import {readFile} from 'node:fs/promises';
import {embeddings} from './config';
import {loadDocuments} from "./ingest/load";
import {chunkDocument, type Strategy} from "./ingest/chunk";


type EvalQuestion = { id: string; type: string; question: string; sources: string[] };

const cosine = (a: number[], b: number[]) => {
    const dot = a.reduce((sum, v, i) => sum + v *b[i], 0)
    const norm = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
    return dot / (norm(a) * norm(b));
}

const K = 4;
const questions: EvalQuestion[] = JSON.parse(await readFile("data/eval/questions.json", "utf-8"))
const answerable = questions.filter((q) => q.sources.length > 0);
const questionVectors = await embeddings.embedDocuments(answerable.map(q => q.question));

const docs = await loadDocuments();

for(const strategy of ["fixed", "recursive", "markdown"] as Strategy[]) {
    const chunks = await chunkDocument(docs, strategy);
    const chunkVectors = await embeddings.embedDocuments(answerable.map(q => q.question));

    let hits = 0;
    const misses: string[] = [];

    answerable.forEach((q, qi) => {
        const topK = chunkVectors.map((vec, ci) => ({
            score: cosine(questionVectors[qi], vec),
            source: chunks[ci].metadata.source as string
        }))
            .sort((a, b) => b.score - a.score)
            .slice(0, K)

        const found = q.sources.every((s) => topK.some((t) => t.source === s))
        if (found) hits ++;
        else misses.push(`${q.id} (${q.type}) got: ${[...new Set(topK.map((t) => t.source))].join(", ")}`);
    });


    console.log(`\n=== ${strategy}: ${hits}/${answerable.length} questions had all sources in top ${K} ===`);
    misses.forEach((m) => console.log("  miss:", m));
}