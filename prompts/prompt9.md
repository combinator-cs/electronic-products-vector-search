Add a lightweight script scripts/smoke-test.ts that:

Reads BASE_URL from env (default http://localhost:3000
)

Hits /health and /search?q=...&k=3

Prints top results (title + similarity)
Acceptance:

Running it after server start gives visible confirmation