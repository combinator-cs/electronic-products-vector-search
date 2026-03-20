# API Reference

Base URL: `http://localhost:3000`

## Error model
Errors are JSON in this shape:
```json
{ "error": { "message": "some_error", "code": "SOME_CODE" } }
```

## GET /health
Liveness probe.

Response:
```json
{ "ok": true }
```

## GET /ready
Readiness probe. Returns ok only when the embedding model can load and Supabase env vars exist.

Response:
```json
{ "ok": true }
```

## GET /search
Vector search with optional filters.

Query parameters:
- `q` (required, string): search query text
- `k` (optional, positive integer, default: `TOP_K`): number of matches to return
- `brand` (optional, string): exact match filter
- `main_cat` (optional, string): exact match filter
- `category` (optional, string): exact match filter
- `minPrice` (optional, number): minimum price filter
- `maxPrice` (optional, number): maximum price filter

Success response:
```json
{
  "query": "wireless mouse",
  "k": 5,
  "filters": { "brand": "Logitech", "minPrice": 20, "maxPrice": 100 },
  "results": [
    {
      "product_id": "123",
      "title": "Wireless Mouse",
      "text": "...",
      "brand": "Logitech",
      "main_cat": "Computers",
      "category": "...",
      "price": 49.99,
      "text_source": "description",
      "similarity": 0.84
    }
  ]
}
```

Notes:
- `results` is the raw array returned by the Supabase `match_products` RPC.
- The `filters` object is always present but only includes supplied keys.
- No hard cap is enforced on `k`; keep it reasonably small to limit RPC cost.

Example:
```bash
curl "http://localhost:3000/search?q=wireless%20mouse&k=5&brand=Logitech&minPrice=20&maxPrice=100"
```

## POST /search
Vector search without filters (current implementation). Uses a JSON body.

Body:
```json
{ "query": "bluetooth speakers", "limit": 5 }
```

Rules:
- `query` is required and must be a non-empty string (whitespace-only is rejected).
- `limit` is optional; when provided it must be an integer in `[1, 50]`.
- Extra fields are rejected (JSON schema `additionalProperties: false`).

Success response:
```json
{
  "query": "bluetooth speakers",
  "count": 5,
  "results": [
    { "product_id": "123", "title": "...", "similarity": 0.84 }
  ]
}
```

Example:
```bash
curl -X POST "http://localhost:3000/search" \
  -H "content-type: application/json" \
  -d "{\"query\":\"bluetooth speakers\",\"limit\":5}"
```

## Error codes and status codes
- `VALIDATION_ERROR` (HTTP 400): invalid inputs (missing `q`, invalid `k`, invalid JSON body, etc.)
- `SUPABASE_ERROR` (HTTP 502): Supabase RPC failure (`match_products` errors, type mismatches, etc.)
- `EMBEDDING_ERROR` (HTTP 500): embedding/model failure (`@xenova/transformers`)
- `SERVICE_UNAVAILABLE` (HTTP 503): readiness requirement not met
- `INTERNAL_ERROR` (HTTP 500): unexpected server error
