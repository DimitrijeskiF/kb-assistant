import {createInterface} from "node:readline/promises";
import {Command, MemorySaver} from "@langchain/langgraph";
import {createAgent, humanInTheLoopMiddleware, type HITLRequest, type HITLResponse} from "langchain";
import {chatModel} from "../config";
import {tools} from "./tools";

export const agent = createAgent({
    model: chatModel,
    tools,
    systemPrompt: `You are the internal assistant of Northwind Cloud.
                    Use search_knowledge_base for questions about policies, runbooks and past incidents, and cite the sources it returns.
                    Use get_ticket when the user names a ticket id. Only call create_ticket when the user explicitly asks you to open a ticket.
                    If the tools return nothing useful, say you could not find it. Never invent company facts.`,
    checkpointer: new MemorySaver(),
    middleware: [
        humanInTheLoopMiddleware({
            interruptOn: {
                create_ticket: {allowedDecisions: ["approve", "reject"]}
            }
        })
    ]
});

if (import.meta.url === `file://${process.argv[1]}`) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const config = {configurable: {thread_id: "demo-1"}}

    while(true) {
        const text = await rl.question("\nyou> ");
        if (text === "exit") break;
        let result = await agent.invoke({ messages: [{ role: "user", content: text }] }, config);

        while (result.__interrupt__?.length){
            const request = result.__interrupt__[0].value as HITLRequest;
            const decisions: HITLResponse["decisions"] = [];
            for (const action of request.actionRequests) {
                console.log(`\nThe assistant wants to call ${action.name} with`, action.args);
                const ok = (await rl.question("Approve? (y/n) ")) === "y";
                decisions.push(ok ? { type: "approve" } : { type: "reject", message: "The user declined this action." });
            }

            result = await agent.invoke(new Command({ resume: { decisions } }), config);
        }
        console.log(`\nassistant> ${result.messages.at(-1)?.content}`);
    }
    rl.close();
}
