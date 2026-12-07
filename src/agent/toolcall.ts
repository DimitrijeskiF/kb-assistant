import {chatModel} from "../config";
import {tools} from "./tools";

const modelWithTools = chatModel.bindTools(tools);



const response = await modelWithTools.invoke("What was ticket TCK-1017 about?");


console.log("content:", JSON.stringify(response.content));
console.log("tool_calls:", response.tool_calls);
