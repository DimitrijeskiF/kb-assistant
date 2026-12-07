import {ChatPromptTemplate} from "@langchain/core/prompts";
import {StringOutputParser} from "@langchain/core/output_parsers";
import {chatModel} from "./config";

const prompt = ChatPromptTemplate.fromMessages([
   ["system", `Answer using ONLY the context below.
If the answer is not in the context, say "I don't know based on the available documents."

Context:
{context}`],
    ["human", "{question}"]
])

const chain = prompt.pipe(chatModel).pipe(new StringOutputParser());

const context = `Leave Policy v3: Employees receive 25 days of paid annual leave.
Up to 5 unused days carry over to the next year. Requests need manager approval 14 days ahead.`;


console.log(await chain.invoke({ context, question: "How many days can I carry over?" }));
console.log(await chain.invoke({ context, question: "What is the parental leave policy?" }));