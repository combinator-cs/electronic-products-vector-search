#Search function (RPC) with filters
#This lets Node+TS backend call one function: “match products”.

create or replace function public.match_products(
query_embedding vector(384),
match_count int default 10,
filter_brand text default null,
filter_main_cat text default null,
filter_category text default null,
filter_price_min numeric default null,
filter_price_max numeric default null
)
returns table (
product_id text,
title text,
text text,
brand text,
main_cat text,
category text,
price numeric,
text_source text,
similarity float4
)
language sql
stable
as $$
select
p.product_id,
p.title,
p.text,
p.brand,
p.main_cat,
p.category,
p.price,
p.text_source,
-- cosine distance operator returns distance (smaller is better),
-- convert to "similarity-ish" (bigger is better)
(1 - (p.embedding <=> query_embedding))::float4 as similarity
from public.products p
where
(filter_brand is null or p.brand = filter_brand)
and (filter_main_cat is null or p.main_cat = filter_main_cat)
and (filter_category is null or p.category = filter_category)
and (filter_price_min is null or p.price >= filter_price_min)
and (filter_price_max is null or p.price <= filter_price_max)
order by p.embedding <=> query_embedding
limit match_count;

$$
;
$$
