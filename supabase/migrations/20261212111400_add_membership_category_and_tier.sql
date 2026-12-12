alter table public.memberships
  add column category text not null default 'warehouse_club'
    check (category in ('warehouse_club', 'grocery_loyalty', 'delivery_plan', 'other')),
  add column tier text not null default ''
    check (char_length(tier) <= 80);
