# Project Guide

This repository provides a minimal backend for semantic (vector) search over an electronics product catalog. Query embedding happens in the API, while similarity search and filtering occur inside Supabase via a SQL RPC.

## System overview
- Embedding: `@xenova/transformers` with `Xenova/all-MiniLM-L6-v2` (384 dims, mean pooled, normalized).
- Storage: Supabase Postgres with pgvector and a `public.products` table.
- Search: SQL function `public.match_products` performs similarity search and filtering.
- API: Fastify routes accept queries, call the RPC, and return results.

## Data model (expected)
The reference schema in [`supabase_queries/query1.md`](../supabase_queries/query1.md) defines:
- `public.products` with `embedding vector(384)`
- Metadata fields: `title`, `text`, `brand`, `main_cat`, `category`, `price`, `text_source`
- Similarity score returned by the RPC (`similarity float4`)

## Repository layout
- [`src/index.ts`](../src/index.ts) - process startup and optional embedding warmup
- [`src/server.ts`](../src/server.ts) - Fastify configuration, logging, `/health`, `/ready`
- [`src/routes/search.ts`](../src/routes/search.ts) - `/search` endpoints and validation
- [`src/lib/embeddings.ts`](../src/lib/embeddings.ts) - embedding pipeline and dimension validation
- [`src/lib/supabase.ts`](../src/lib/supabase.ts) - Supabase client and RPC call
- [`supabase_queries/`](../supabase_queries/) - SQL files for pgvector, schema, indexes, RPC
- [`dataExtractor/`](../dataExtractor/) - dataset sampling helper and ingestion notebook
- [`apiCollections/`](../apiCollections/) - Bruno collection for manual API testing

## Setup sequence (Supabase)
Open the Supabase Dashboard -> SQL Editor and apply the SQL from [`supabase_queries/`](../supabase_queries/).

Run in this order:
1. [supabase_queries/query0.md](../supabase_queries/query0.md) - enable pgvector extension
2. [supabase_queries/query1.md](../supabase_queries/query1.md) - create `public.products` (includes `embedding vector(384)`)
3. [supabase_queries/query2.md](../supabase_queries/query2.md) - optional `updated_at` trigger
4. [supabase_queries/query3.md](../supabase_queries/query3.md) - optional filter indexes
5. [supabase_queries/query5.md](../supabase_queries/query5.md) - create `public.match_products` RPC

After ingestion (recommended for real workloads):
- [supabase_queries/query4.md](../supabase_queries/query4.md) - add HNSW index for fast vector search

Execution note:
- SQL files are Markdown and include comment lines. Execute only the SQL statements.

Expected end state:
- `vector` extension enabled
- `public.products` table with `embedding vector(384)`
- `public.match_products(...)` accepts `query_embedding vector(384)` and returns a similarity score

## Data ingestion
Options:
- Generate a local JSONL sample with [`dataExtractor/dataSampler.py`](../dataExtractor/dataSampler.py)
- Or provide your own JSONL file with fields matching the reference schema

Example:
```bash
python dataExtractor/dataSampler.py path/to/meta_Electronics.json --output dataExtractor/electronics_sample_3000.local.jsonl
python dataExtractor/inspect.py dataExtractor/electronics_sample_3000.local.jsonl
```

Notebook ingestion:
- [`dataExtractor/initial_db_data_ingestion.ipynb`](../dataExtractor/initial_db_data_ingestion.ipynb) loads a local JSONL file, computes embeddings, and upserts into `public.products`.
- Update the notebook `INPUT` path to the JSONL file you generated or supplied locally.
- The notebook expects `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the environment.

After ingestion:
- Apply the HNSW index SQL ([supabase_queries/query4.md](../supabase_queries/query4.md)) for faster similarity search.

## Runtime behavior
- Embedding model is loaded once and reused; warmup is controlled by `WARMUP_EMBEDDINGS`.
- Transformers.js downloads model files on first run and caches under `node_modules/@xenova/transformers/.cache/`.
- Default result count is `TOP_K` when `k`/`limit` are omitted.

## Operational endpoints
- `GET /health` returns `{ "ok": true }`
- `GET /ready` returns `{ "ok": true }` only when Supabase env vars exist and the model can load

## Observability and error model
- Logging: Fastify logger enabled.
- Errors: consistent JSON shape; see [API.md](API.md).

## Security and operations
- `SUPABASE_SERVICE_ROLE_KEY` must remain server-side.
- Add authentication and rate limiting before exposing publicly.

## Further documentation
- [API.md](API.md) - endpoint inputs/outputs and error model
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - common setup and runtime issues
