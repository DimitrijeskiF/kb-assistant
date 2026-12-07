import {createClient} from "@supabase/supabase-js";
import {SupabaseVectorStore} from "@langchain/community/vectorstores/supabase";
import {embeddings} from "./config";

export const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

export const vectorStore = new SupabaseVectorStore(embeddings, {
    client: supabase,
    tableName: 'documents',
    queryName: 'match_documents'
})

