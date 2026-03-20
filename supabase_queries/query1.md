#Create products table (vector(384))
#This matches the JSONL ingestion schema and MiniLM's 384-dim output.

create table if not exists public.products (
product_id text primary key,
title text not null,
text text not null,

-- MiniLM embedding (384 dims)
embedding vector(384) not null,

brand text,
main_cat text,
category text,
price numeric,
text_source text, -- description / feature / title

model_name text not null default 'all-MiniLM-L6-v2',
embedded_at timestamptz not null default now(),

created_at timestamptz not null default now(),
updated_at timestamptz not null default now()
);
