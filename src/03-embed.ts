import {embeddings} from './config'


const cosine = (a: number[], b: number[]) => {
    const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
    const norm = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
    return dot / (norm(a) * norm(b));
};

const question = "How many vacations days do I get?"


const docs = [
    "Employees receive 25 days of paid annual leave per year.",
    "To restart the payments service, run the deploy rollback script.",
    "Vacation requests must be approved by your manager.",
];

const qVec = await embeddings.embedQuery(question);
const dVec = await embeddings.embedDocuments(docs);

console.log('dimensions', qVec.length);
dVec.forEach((d, i) => console.log(cosine(qVec, d).toFixed(3), docs[i]))
