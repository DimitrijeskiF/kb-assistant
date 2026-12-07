import {loadDocuments} from "./ingest/load";
import {chunkDocument, type  Strategy} from "./ingest/chunk";

const docs =await loadDocuments();
console.log(`Loaded ${docs.length} documents\n`, docs)

for (const strategy of ['fixed', 'recursive', 'markdown'] as Strategy[]) {
    const chunks = await chunkDocument(docs, strategy);
    const sizes = chunks.map((c) => c.pageContent.length);
    const avg = Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length)

    console.log(`=== ${strategy}: ${chunks.length} chunks, avg ${avg} chars, max ${Math.max(...sizes)} ===`);

    const zurich = chunks.find((c)=> c.pageContent.includes('Zurich'));

    console.log(zurich?.pageContent);
    console.log();
}