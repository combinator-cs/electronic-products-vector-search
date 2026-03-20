Implement src/lib/embeddings.ts using @xenova/transformers:

Load embedder lazily as a singleton (pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2'))

Embed text with pooling: 'mean' and normalize: true

Return number[]

Validate the output vector length is exactly 384; throw a descriptive error otherwise

Add a warmupEmbeddings() function that loads the model at server startup (optional but recommended)
Acceptance:

First embedding call loads model once; subsequent calls reuse it

Returned vector is length 384

Errors are descriptive