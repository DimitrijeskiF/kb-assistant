import { Document } from "@langchain/core/documents";
import {RecursiveCharacterTextSplitter} from "@langchain/textsplitters";


export type Strategy = "fixed" | "recursive" | "markdown";

const splitter: Record<Strategy, RecursiveCharacterTextSplitter> = {
    fixed: new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 0,
        separators: [""]
    }),
    recursive: new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 80,
    }),
    markdown: new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 80,
    }),
}

export async function chunkDocument(docs: Document[], strategy: Strategy): Promise<Document[]> {
    const tickets = docs.filter((d) => d.metadata.docType === "tickets");
    const rest = docs.filter((d) => d.metadata.docType !== "tickets");

    const chunks = await splitter[strategy].splitDocuments(rest);

    return [...chunks, ...tickets].map((chunk, i) => {
        chunk.metadata.chunkIndex = i;
        chunk.metadata.strategy = strategy;
        return chunk;
    })
}