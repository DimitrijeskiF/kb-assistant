import type { Document } from "@langchain/core/documents";
import {StringOutputParser} from "@langchain/core/output_parsers";
import {ChatPromptTemplate} from "@langchain/core/prompts";
import {END, START, StateGraph, StateSchema, type GraphNode} from "@langchain/langgraph";
import {z} from "zod";
import {chatModel} from "../config";
import {answerPrompt, formatDocs} from "../rag/chain";

import {retrieve} from "../rag/retrieve";

const MAX_ATTEMPTS: number = 3;
export const REFUSAL: string = "I could not find this in the knowledge base.";

const State = new StateSchema({
    question: z.string(),
    queries: z.array(z.string()).default(()=> []),
    category: z.string().default(""),
    docs: z.array(z.custom<Document>()).default(() => []),
    sufficient: z.boolean().default(false),
    answer: z.string().default(""),
})

const retrieveNode: GraphNode<typeof State> = async (state) => {
    const {query, docs} = await retrieve(state.question, state.queries);
    return {queries: [...state.queries, query], docs};
}

const Grade = z.object({
    sufficient: z.boolean().describe("true only if the passages contain the information needed to answer"),
});

const Triage = z.object({
    category: z.enum(["hr", "it", "finance", "engineering", "other"]).describe("Which team this question belongs to"),
})

const gradePrompt = ChatPromptTemplate.fromMessages([
    ["system", "Decide whether the passages contain enough information to answer the question. Judge the content, not the topic."],
    ["human", "Question: {question}\n\nPassages:\n{context}"],
])

const grader = gradePrompt.pipe(chatModel.withStructuredOutput(Grade));
const triage = chatModel.withStructuredOutput(Triage);

const classifyNode: GraphNode<typeof State> = async (state) => {
    const { category } = await triage.invoke(state.question);
    return { category };
}
const gradeNode: GraphNode<typeof State> = async (state) => {
    if(state.docs.length === 0) return {sufficient: false};

    const {sufficient} = await grader.invoke({
        question: state.question,
        context: formatDocs(state.docs),
    })

    return {sufficient}
}

const generate = answerPrompt.pipe(chatModel).pipe(new StringOutputParser())

const generateNode: GraphNode<typeof State> = async (state) => ({
    answer: await generate.invoke({question: state.question, context: formatDocs(state.docs) }),
});

const refuseNode: GraphNode<typeof State> = async () => ({answer: REFUSAL, docs: []})

const route = (state: typeof State.State) => {
    if(state.sufficient) return "generate";
    return state.question.length < MAX_ATTEMPTS ? "retrieve" : "refuse"
}

export const ragGraph = new StateGraph(State)
    .addNode("classify", classifyNode)
    .addNode("retrieve", retrieveNode)
    .addNode("grade", gradeNode)
    .addNode('generate', generateNode)
    .addNode("refuse", refuseNode)
    .addEdge(START, "classify")
    .addEdge("classify", "retrieve")
    .addEdge("retrieve", "grade")
    .addConditionalEdges("grade", route, ["generate", "retrieve", "refuse"])
    .addEdge("generate", END)
    .addEdge("refuse", END)
    .compile();

if(import.meta.url === `file://${process.argv[1]}`) {
    const question = process.argv[2] ?? "What is the hotel limit per night in Zurich?";
    const stream = await ragGraph.stream({question}, {streamMode: "updates"})

    for await (const update of stream) {
        for(const [node, change] of Object.entries(update)) {
            const {docs, ...rest} = change as Record<string, unknown>;
            console.log(`\n[${node}]`, rest, Array.isArray(docs) ? `(${docs.length} docs)` : "");
        }
    }
}