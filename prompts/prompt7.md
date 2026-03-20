Add startup behavior:

On server start, call warmupEmbeddings() to preload model (behind a config flag is fine, default ON)

Add /ready endpoint that returns ok only if:

embeddings model loaded successfully (or can load)

Supabase credentials are present
Acceptance:

Cold start loads model once

/ready returns { ok: true } when ready