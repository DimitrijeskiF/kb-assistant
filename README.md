# kb-assistant

A learning project: an internal knowledge-base assistant for a fictional company, "Northwind Cloud", built with LangChain.js and LangGraph in TypeScript. It answers questions about policies, runbooks and support tickets, cites its sources, and refuses when the answer isn't in the knowledge base.

## Stack

- **LLM and embeddings:** local models through Ollama (`llama3.2`, `nomic-embed-text`)
- **Vector store:** Supabase (pgvector), using a `hybrid_search` RPC that combines keyword and vector search
- **Orchestration:** LangChain.js, LangGraph, Zod for structured output

## What's inside

| Path | What it does |
|------|--------------|
| `src/01-*.ts` … `src/09-*.ts` | Step-by-step exercises: invoke, stream, embeddings, prompts, chains, structured output, context, chunk inspection, retrieval comparison |
| `src/ingest/` | Loads `data/`, chunks it and writes it to Supabase |
| `src/rag/` | Basic RAG chain, plus hybrid search, query rewriting and reranking |
| `src/graph/rag-graph.ts` | LangGraph RAG flow: classify → retrieve → grade → generate, retrying with a rewritten query or refusing |
| `src/agent/` | Tool-calling agent (search the KB, get a ticket, create a ticket) with human approval before a ticket is created |
| `src/eval/run.ts` | Runs the eval questions through the graph and grades the answers with an LLM judge |
| `data/` | Fictional dataset with deliberate traps (outdated policy versions, answers inside tables, rumours, Macedonian text, unanswerable questions). See `data/README.md` |

## Setup

1. Install [Ollama](https://ollama.com) and pull the models:
   ```bash
   ollama pull llama3.2
   ollama pull nomic-embed-text
   ```
2. Install dependencies: `npm install`
3. Create `.env` with your Supabase project:
   ```
   SUPABASE_URL=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
   The database needs a `documents` table, plus the `match_documents` and `hybrid_search` functions.

## Run

```bash
npx tsx --env-file=.env src/ingest/run.ts                  # load the data into Supabase
npx tsx --env-file=.env src/rag/chain.ts "your question"   # simple RAG answer
npx tsx --env-file=.env src/agent/agent.ts                 # chat with the agent
npx tsx --env-file=.env src/eval/run.ts                    # run the evaluation
```
