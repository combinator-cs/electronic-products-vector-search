#Vector index (add AFTER ingestion)
#For 3,000 rows, we can skip this, but it’s good practice to add once ingestion is done.
#HNSW index (recommended)

create index if not exists idx_products_embedding_hnsw
on public.products
using hnsw (embedding vector_cosine_ops);
