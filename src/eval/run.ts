import {readFile} from "node:fs/promises";
import {z} from 'zod';
import {chatPromptTempkate, ChatPromptTemplate} from '@langchain/core/prompts';
import {chatModel} from "../config";
import { REFUSAL, ragGraph} from "../graph/rag-graph";

type EvalQuestion = {id: string; question: string; expected: string; sources: string[], type: string};

const Verdict = z.object({
    correct: z.boolean().describe("true only if the answer states the same facts as the expected answer"),
    reason: z.string().describe("One short sentence"),
})

const judge = ChatPromptTemplate.fromMessages([
    ["system", "You grade answers of a company assistant. Compare the answer with the expected answer. Wording may differ; numbers, dates and names must match. Extra correct detail is fine. A contradicting number is wrong."],
    ["human", "Question: {question}\nExpected: {expected}\nAnswer: {answer}"],
]).pipe(chatModel.withStructuredOutput(Verdict));

const questions: EvalQuestion[] = JSON.parse(await readFile("data/eval/questions.json"));
const rows = [];


for(const q of questions) {
    const started = Date.now();
    const state = await ragGraph.invoke({question: q.question});

    const retrieved = new Set(state.docs.map((d) => d.metadata.source as string));
    const unanswerable = q.sources.length === 0;

    const correct = unanswerable
        ? state.answer.includes(REFUSAL)
        : (await judge.invoke({question: q.question, expected: q.expected, answer: state.answer}))

    rows.push({
        id: q.id,
        type: q.type,
        retrieval: unanswerable ? "-" : q.sources.every((s) => retrieved.has(s)),
        correct,
        attempts: state.queries.length,
        seconds: Math.round((Date.now() - started) / 1000),
    });
}

console.table(rows);

const answerable = rows.filter((r) => r.retrieval !== '-');

const pct = (n: number, of: number) => `${Math.round((100 * n) / of)}`
console.log("Retrieval hit rate:", pct(answerable.filter((r) => r.retrieval === true).length, answerable.length));
console.log("Answer accuracy:   ", pct(rows.filter((r) => r.correct).length, rows.length));