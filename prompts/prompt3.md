Create src/lib/supabase.ts that exports a singleton Supabase client created from config. Keep it server-only. Add a small helper function rpcMatchProducts(params) that calls the RPC match_products and returns { data, error } in a clean typed way.
Acceptance:

No direct Supabase client creation outside this module

Any Supabase error is surfaced with message + details for logging