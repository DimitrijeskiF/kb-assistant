import {chatModel} from "./config";
import * as process from "node:process";

const stream = await chatModel.stream("Explain what a vector database is in 3 sentences.");

for await (const chunk of stream) {
    process.stdout.write(chunk.content as string);
}