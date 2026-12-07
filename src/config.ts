import {ChatOllama, OllamaEmbeddings} from "@langchain/ollama";

export const chatModel = new ChatOllama({
    model: 'llama3.2:latest',
    temperature: 0,
    numCtx: 8192
})

export const embeddings = new OllamaEmbeddings({
    model: 'nomic-embed-text',
})
