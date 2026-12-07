import type {Document} from "@langchain/core/documents";
import {StringOutputParser} from "@langchain/core/output_parsers";
import {ChatPromptTemplate} from "@langchain/core/prompts";
import {RunnablePassthrough, RunnableSequence} from "@langchain/core/runnables";
import {chatModel} from "../config";
import {vectorStore} from "../store";

const retriever = vectorStore.asRetriever({k: 4, filter: {}});

export const formatDocs = (docs: Document[]) => docs.map((d, i) => `[${i + 1}] source: ${d.metadata.source}\n${d.pageContent}`).join("\n\n---\n\n");

export const answerPrompt = ChatPromptTemplate.fromMessages([
    [ "system",`You are the internal knowledge-base assistant of Northwind Cloud.
Answer using only the context below. After each fact, cite its context number like [1].
If the context does not contain the answer, reply exactly: "I could not find this in the knowledge base."
Do not use outside knowledge and do not guess.

Context:
{context}`],

    ["human", "{question}"],
]);


export const ragChain = RunnableSequence.from([
    RunnablePassthrough.assign({
        docs: (input: { question: string }) => retriever.invoke(input.question),
    }),
    RunnablePassthrough.assign({
       context: (input: { question: string; docs: Document[] }) => formatDocs(input.docs),
    }),
    RunnablePassthrough.assign({
        answer: answerPrompt.pipe(chatModel).pipe(new StringOutputParser()),
    }),
])

if(import.meta.url === `file://${process.argv[1]}`) {
    const question = process.argv[2] ?? "How many unused leave days can I carry over, and until when?";
    const result = await ragChain.invoke({ question });
    console.log(result.answer);
    console.log("\nSources:");
    result.docs.forEach((d: Document, i: number) => console.log(`[${i + 1}] ${d.metadata.source}`));
}


