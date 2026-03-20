Write README.md explaining:

What the service does (vector search over Supabase pgvector via RPC)

Required env vars and example .env (no real keys)

How to run dev/build/start

Example curl commands:

/health

/search?q=...

filters example with brand and price range

Notes:

Service role key must never be used client-side

Embedding dimension must match DB (384)
Acceptance:

A new user can run this with minimal steps