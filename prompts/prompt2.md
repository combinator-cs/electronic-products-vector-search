Add a src/lib/config.ts module that loads and validates env vars:

SUPABASE_URL

SUPABASE_SERVICE_ROLE_KEY

PORT (default 3000)

TOP_K (default 10)
Also export a typed config object. Fail fast on missing required env vars with a clear error message.
Acceptance:

App fails at startup if required env vars are missing

App logs a clear message about what is missing