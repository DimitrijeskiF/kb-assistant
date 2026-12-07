import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import {chatModel} from "./config";

const response = await chatModel.invoke([
    new SystemMessage("You are an internal IT helpdesk assistant. Answer in two sentences."),
    new HumanMessage("How do I reset my VPN password?")
]);


console.log('Contetn:', response.content);
console.log(response.usage_metadata);