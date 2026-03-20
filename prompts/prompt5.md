Add GET /search route under src/routes/search.ts and register it from src/server.ts.
Requirements:

Query params:

q (required string)

k (optional int, default TOP_K)

brand, main_cat, category (optional strings)

minPrice, maxPrice (optional numbers)

Validate inputs (empty q -> 400)

Create query embedding using embeddings module

Call Supabase RPC match_products with:

query_embedding

match_count

filter_brand, filter_main_cat, filter_category, filter_price_min, filter_price_max

Response JSON:

{ query, k, filters, results }

Ensure numeric params parse safely (invalid -> 400)
Acceptance:

GET /search?q=wireless%20mouse&k=5 returns 200 with array results

Missing q returns 400