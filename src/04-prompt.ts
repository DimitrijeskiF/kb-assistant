import {ChatPromptTemplate} from "@langchain/core/prompts";

export const helpDeskPrompt = ChatPromptTemplate.fromMessages([
    ["system", "You are the internal helpdesk assistant for {company}. Answer in at most {maxSentences} sentences."],
    ["human", "{question}"],
])

