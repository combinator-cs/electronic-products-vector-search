#Filter indexes (B-tree)
#These helps in: WHERE brand = ... / main_cat = ... filters.

create index if not exists idx_products_brand on public.products (brand);
create index if not exists idx_products_main_cat on public.products (main_cat);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_price on public.products (price);
