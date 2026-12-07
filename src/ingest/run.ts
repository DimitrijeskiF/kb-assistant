import {supabase, vectorStore} from "../store";
import {loadDocuments} from "./load";
import {chunkDocument} from './chunk';

const docs = await loadDocuments();
const chunks = await chunkDocument(docs, 'markdown')

const {error} = await supabase.from("documents").delete().gte("id", 0)

if (error) throw error;

await vectorStore.addDocuments(chunks);

console.log(`Ingested ${chunks.length} chunks from ${docs.length} documents`);
