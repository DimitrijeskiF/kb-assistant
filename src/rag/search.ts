import {vectorStore} from "../store";

const question = process.argv[2] ?? "How many unused leave days can I carry over?";

for (const filter of [undefined, {status: 'current'}]) {
    console.log(`\n=== filter: ${JSON.stringify(filter)} ===`);
    const results = await vectorStore.similaritySearchWithScore(question, 4, filter);

    for (const [doc, score] of results) {
        console.log(score.toFixed(3), doc.metadata.source)
    }

}