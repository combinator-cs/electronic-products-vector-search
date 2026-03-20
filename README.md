# Electronic Products Vector Search API

Semantic search backend for electronics product data. The service embeds query text, calls a Supabase Postgres RPC backed by pgvector, and returns ranked results with optional filters.

Node.js backend built with a prompt-first vibe-coding workflow; the prompts are provided in order in [`prompts`](prompts/).

## Capabilities

- Fastify + TypeScript HTTP API with request logging.
- Embedding model: `Xenova/all-MiniLM-L6-v2` (384 dims, mean pooled, normalized).
- Vector search via Supabase RPC `match_products`.
- Filters: brand, main category, category, price range.

## Requirements

- Node.js 18+
- Supabase project with pgvector enabled

## Configuration

Environment variables:

| Name                        | Required | Default | Notes                    |
| --------------------------- | -------- | ------- | ------------------------ |
| `SUPABASE_URL`              | yes      | -       | Supabase project URL     |
| `SUPABASE_SERVICE_ROLE_KEY` | yes      | -       | Server-side only         |
| `PORT`                      | no       | `3000`  | Listen port              |
| `TOP_K`                     | no       | `10`    | Default result count     |
| `WARMUP_EMBEDDINGS`         | no       | `true`  | Preload model at startup |

Values are available in the Supabase Dashboard (Project Settings -> API).

Example `.env`:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PORT=3000
TOP_K=10
WARMUP_EMBEDDINGS=true
```

## Local setup summary

1. Create a Supabase project.
2. Apply the SQL in [`supabase_queries/`](supabase_queries/) and create the RPC (see [`docs/PROJECT.md`](docs/PROJECT.md)).
3. Ingest data into `public.products` (see [`docs/PROJECT.md`](docs/PROJECT.md)).
4. Start the API:
   ```bash
   npm install
   npm run dev
   ```

## API quick reference

- Base URL: `http://localhost:3000`
- Error shape: `{ "error": { "message": "some_error", "code": "SOME_CODE" } }`

```bash
curl http://localhost:3000/health
curl http://localhost:3000/ready
curl "http://localhost:3000/search?q=wireless%20mouse"
curl "http://localhost:3000/search?q=wireless%20mouse&brand=Logitech&minPrice=20&maxPrice=100"

curl -X POST http://localhost:3000/search \
  -H "content-type: application/json" \
  -d '{"query":"bluetooth speakers","limit":5}'
```

## Notes

- `SUPABASE_SERVICE_ROLE_KEY` must remain server-side.
- Embedding dimension must match the DB: `vector(384)`.
- The first run may download the model; `WARMUP_EMBEDDINGS=true` preloads it at startup.

## Documentation

- [docs/PROJECT.md](docs/PROJECT.md) - Supabase setup, ingestion, and system details
- [docs/API.md](docs/API.md) - Endpoint contract (requests, responses, errors)
- [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) - Common setup/runtime issues

## Attribution (Tools & Data)

- Fastify: https://www.fastify.io/
- Supabase: https://supabase.com/
- pgvector: https://github.com/pgvector/pgvector
- Transformers.js (`@xenova/transformers`): https://github.com/xenova/transformers.js
- sentence-transformers: https://www.sbert.net/
- Bruno (API client): https://www.usebruno.com/
- Amazon Product Data (UCSD): https://cseweb.ucsd.edu/~jmcauley/datasets/amazon_v2/
