Improve server robustness:

Add centralized error handler in Fastify:

For validation errors return 400

For upstream Supabase errors return 502 with safe message

For embedding/model errors return 500

Add request logging (Fastify logger is fine)

Add a request-id (if simple)
Acceptance:

Errors are consistent JSON shape: { error: { message, code } }

Logs include request path and error stack when relevant