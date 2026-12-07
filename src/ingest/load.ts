import {readdir,  readFile} from "node:fs/promises"
import {join, relative, extname} from 'node:path'
import {parse} from "csv-parse/sync"
import {Document} from "@langchain/core/documents"

const DATA_DIR = 'data';


async function walk (dir: string): Promise<string[]> {
    const entries = await readdir(dir, { withFileTypes: true });
    const paths = await Promise.all(
        entries.map((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
    )

    return paths.flat();
}

export async function loadDocuments(): Promise<Document[]> {
    const docs : Document[] = [];

    for (const path of await walk(DATA_DIR)) {
        const source = relative(DATA_DIR, path);
        const docType = source.split("/")[0];
        const ext = extname(path);

        if(docType === "eval" || source === "README.md") continue;

        const text = await readFile(path, "utf8");
        if(ext === '.csv') {
            const rows: Record<string, string>[] = parse(text, {columns: true});

            for(const row of rows) {
                docs.push(
                    new Document({
                        pageContent: `Ticket ${row.ticket_id}: ${row.subject}\nProblem: ${row.description}\nResolution: ${row.resolution}`,
                        metadata: {
                            source,
                            docType,
                            ticketId: row.ticket_id,
                            category: row.category,
                            priority: row.priority,
                            createdAt: row.created_at,
                        }
                    })
                )
            }
         } else {
            // const status = /\*\*Status:\*\*\s*SUPERSEDED/i.test(text) ? "superseded" : "current";
            const status = 'current'
            docs.push(new Document({ pageContent: text, metadata: { source, docType, status } }));
        }
    }
    return docs;
}

await loadDocuments();