import { z } from "zod"
import {chatModel} from "./config";

const TicketTriage = z.object({
    category: z.enum(["hr", "it", "billing", "engineering", "other"])
        .describe("Which team should handle this"),
    priority: z.enum(["low", "medium", "high"])
        .describe("high only if work is blocked or money or data is at risk"),
    summary: z.string().describe("One sentence summary"),
})

const triageModel = chatModel.withStructuredOutput(TicketTriage)

const result = await triageModel.invoke(
    "Ticket: Production payments API returns 500 since 09:10, customers cannot check out."
);

console.log(result);
console.log(result.category);