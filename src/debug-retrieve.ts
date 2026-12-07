import { hybridSearch, rerank } from "./rag/retrieve";

const question = "How many days of annual leave do I get?";

const candidates = await hybridSearch(question);
console.log("candidates from SQL:", candidates.length);
candidates.slice(0, 3).forEach((d) => console.log("  ", d.metadata.source));

const ranked = await rerank(question, candidates);
console.log("after rerank:", ranked.length);