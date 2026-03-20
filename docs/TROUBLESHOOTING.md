# Troubleshooting

## Symptom: process exits at startup
Possible causes:
- Missing required env vars (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`)
- Invalid numeric env vars (`PORT`, `TOP_K`)
- Invalid boolean env var (`WARMUP_EMBEDDINGS`)

## Symptom: /ready returns 500 (EMBEDDING_ERROR)
Possible causes:
- Model download blocked on first run (no network access)
- Cache directory not writable

Checks:
- Ensure outbound network access for the initial model download.
- Ensure the process can write to `node_modules/@xenova/transformers/.cache/`.

## Symptom: /search returns 502 (SUPABASE_ERROR)
Possible causes:
- RPC `public.match_products` missing or failed to create
- RPC parameter types do not match (`vector(384)`)
- Table schema mismatch (`products.embedding` not `vector(384)`)

Checks:
- Re-apply SQL from [`supabase_queries/`](../supabase_queries/) in order.
- Confirm `public.match_products` exists and uses the expected parameter types.
- Confirm `public.products.embedding` is `vector(384)`.

## Symptom: /search returns empty results
Possible causes:
- No data ingested into `public.products`
- Filters too strict (exact match semantics)
- Narrow or ambiguous query text

Checks:
- Confirm rows exist in `public.products`.
- Retry without filters.
- Try a broader query.

## Symptom: filters do not apply
The reference RPC uses exact equality for `brand`, `main_cat`, and `category`.

Checks:
- Confirm stored values match filter values exactly (case and whitespace).
- If `category` is stored as a serialized list/string, the filter must match that string.

## Symptom: POST /search returns 400 (VALIDATION_ERROR)
Possible causes:
- Missing `query` in JSON body
- `limit` outside `[1, 50]` or not an integer
- Extra fields present (schema rejects `additionalProperties`)

## Symptom: similarity scores look wrong
Possible causes:
- Non-normalized embeddings during ingestion
- Model mismatch between ingestion and query

Checks:
- Ensure ingestion normalizes embeddings (`normalize_embeddings=True`).
- Ensure query embeddings are normalized (`normalize: true`).
- Ensure both paths use `all-MiniLM-L6-v2` (384 dims).
