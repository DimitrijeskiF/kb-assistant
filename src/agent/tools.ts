import {readFile, appendFile} from "node:fs/promises";
import {parse} from "csv-parse/sync"
import { tool } from "@langchain/core/tools";
import {z} from 'zod';
import {formatDocs} from "../rag/chain";
import {retrieve} from "../rag/retrieve";

const TICKETS_FILE = "data/tickets/tickets.csv";

const readTickets = async (): Promise<Record<string, string>[]> =>
    parse(await readFile(TICKETS_FILE, "utf-8"), { columns: true });

const csvCell = (value: string) => `"${value.replaceAll('"', '""')}"`;

export const searchKnowledgeBase = tool(
    async({question}) => {
       const {docs} = await retrieve(question);
       return docs.length ? formatDocs(docs) : "No relevant passages found.";
    },
    {
        name: "search_knowledge_base",
        description:
            "Search Northwind policies, runbooks and past support tickets. Use for any question about company rules, incidents or how something was resolved.",
        schema: z.object({
            question: z.string().describe("A complete question in natural language"),
        }),
    },
)

export const getTicket = tool(
    async ({ ticketId }) => {
    const ticket = (await readTickets()).find((t) => t.ticket_id === ticketId);
    return ticket ? JSON.stringify(ticket) : `No ticket with id ${ticketId}.`;
    },
    {
        name: "get_ticket",
        description: "Fetch one support ticket by its exact id, for example TCK-1017. Returns the live record including status.",
        schema: z.object({ ticketId: z.string().describe("Ticket id in the form TCK-1234") }),
    }
)

export const createTicket = tool(
    async ({subject, description, category, priority}) => {
        const tickets = await readTickets();
        const id = `TCK-${1001 + tickets.length}`;
        const today = new Date().toISOString().slice(0, 10);
        const row = [id, today, category, priority, "open", subject, description, ""].map(csvCell).join(",");

        await appendFile(TICKETS_FILE, row + "\r\n");
        return `Created ticket ${id}.`;
    },
    {

        name: "create_ticket",
        description: "Create a new support ticket. Only use when the user explicitly asks to open a ticket.",
        schema: z.object({
            subject: z.string().describe("Short title"),
            description: z.string().describe("Full description of the problem"),
            category: z.enum(["hr", "it", "finance", "engineering", "support"]),
            priority: z.enum(["low", "medium", "high"]),
        }),
    }
)

export const tools = [searchKnowledgeBase, getTicket, createTicket];