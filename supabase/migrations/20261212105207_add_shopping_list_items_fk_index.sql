create index idx_shopping_list_items_list_household_created_at
  on public.shopping_list_items (shopping_list_id, household_id, created_at desc);

drop index if exists public.idx_shopping_list_items_list_created_at;
