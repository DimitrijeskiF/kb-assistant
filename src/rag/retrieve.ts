import { Document } from "@langchain/core/documents";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { chatModel, embeddings } from "../config";
import { supabase } from "../store";

const rewritePrompt = ChatPromptTemplate.fromMessages([
    [
        "system",
        `Rewrite the user's question as one short search query for a company knowledge base.
Keep exact identifiers (ticket numbers, alert names, commands) unchanged.
If earlier queries are listed, they found nothing useful: use different words.
Return only the query.`,
    ],
    ["human", "Question: {question}\nEarlier queries: {previous}"],
]);

export const rewriteQuery = rewritePrompt.pipe(chatModel).pipe(new StringOutputParser());

type HybridRow = { id: number; content: string; metadata: Record<string, unknown>; score: number };

export async function hybridSearch(query: string, k = 12): Promise<Document[]> {
    const { data, error } = await supabase.rpc("hybrid_search", {
        query_text: query,
        query_embedding: await embeddings.embedQuery(query),
        match_count: k,
        filter: { status: "current" },
    });
    if (error) throw error;
    return (data as HybridRow[]).map(
        (row) => new Document({ pageContent: row.content, metadata: { ...row.metadata, score: row.score } }),
    );
}

const Scores = z.object({
    scores: z.array(
        z.object({
            index: z.number().describe("The number in square brackets of the passage"),
            score: z.number().describe("0 = useless for the question, 10 = contains the answer"),
        }),
    ),
});

const rerankPrompt = ChatPromptTemplate.fromMessages([
    ["system", "Score how useful each passage is for answering the question. Score every passage."],
    ["human", "Question: {question}\n\nPassages:\n{passages}"],
]);

const scorer = rerankPrompt.pipe(chatModel.withStructuredOutput(Scores));

export async function rerank(question: string, docs: Document[], topN = 4): Promise<Document[]> {
    if (docs.length <= topN) return docs;

    const passages = docs.map((d, i) => `[${i}] ${d.pageContent.slice(0, 700)}`).join("\n\n");
    const { scores } = await scorer.invoke({ question, passages });

    const ranked = scores
        .filter((s) => docs[s.index] !== undefined)
        .sort((a, b) => b.score - a.score)
        .slice(0, topN)
        .map((s) => docs[s.index]);

    return ranked.length > 0 ? ranked : docs.slice(0, topN);
}

export async function retrieve(question: string, previous: string[] = []) {
    const query = (await rewriteQuery.invoke({ question, previous: previous.join("; ") || "none" })).trim();
    const candidates = await hybridSearch(query);
    const docs = await rerank(question, candidates);
    console.log({ query, docs })
    return { query, docs };

}

// await retrieve("What does the alert PgReplicationLagHigh mean?")