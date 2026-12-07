import {StringOutputParser} from "@langchain/core/output_parsers";
import {chatModel} from "./config";
import {helpDeskPrompt} from "./04-prompt";

const chain = helpDeskPrompt.pipe(chatModel).pipe(new StringOutputParser())

const answer = await chain.invoke({
        company: "Northwind Cloud",
        maxSentences: 2,
        question: "How do I request a new laptop?",
})

console.log('Answer:', answer)