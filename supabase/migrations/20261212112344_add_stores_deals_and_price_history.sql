-- Reference catalog of stores and warehouse clubs
create table public.stores (
  id bigint generated always as identity primary key,
  slug text not null unique check (char_length(trim(slug)) between 1 and 80),
  name text not null check (char_length(trim(name)) between 1 and 100),
  category text not null default 'warehouse_club'
    check (category in ('warehouse_club', 'grocery_loyalty', 'delivery_plan', 'other')),
  retailer_key text not null check (char_length(trim(retailer_key)) between 1 and 80),
  requires_membership boolean not null default false,
  created_at timestamptz not null default now()
);

-- Live deals table (household-scoped synced/logged deals, or shared global deals when household_id is null)
create table public.deals (
  id bigint generated always as identity primary key,
  household_id bigint references public.households(id) on delete cascade,
  store_id bigint not null references public.stores(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  external_id text,
  source text not null default 'manual'
    check (source in ('kroger_api', 'manual', 'seed')),
  item_name text not null check (char_length(trim(item_name)) between 1 and 160),
  price numeric(10,2) not null check (price > 0),
  regular_price numeric(10,2) check (regular_price is null or regular_price > 0),
  unit text not null default 'each' check (char_length(trim(unit)) between 1 and 40),
  savings_label text not null default '' check (char_length(savings_label) <= 80),
  requires_membership boolean not null default false,
  member_benefit text not null default '' check (char_length(member_benefit) <= 160),
  zip_code text not null default '' check (char_length(zip_code) <= 16),
  valid_until timestamptz,
  synced_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Historical price observations per household and store
create table public.price_history (
  id bigint generated always as identity primary key,
  household_id bigint not null references public.households(id) on delete cascade,
  store_id bigint not null references public.stores(id) on delete cascade,
  deal_id bigint references public.deals(id) on delete set null,
  item_name text not null check (char_length(trim(item_name)) between 1 and 160),
  price numeric(10,2) not null check (price > 0),
  regular_price numeric(10,2) check (regular_price is null or regular_price > 0),
  source text not null default 'manual'
    check (source in ('kroger_api', 'manual')),
  observed_at timestamptz not null default now()
);

-- Indexes covering all foreign keys and primary query paths
create index idx_stores_retailer_key on public.stores (retailer_key);
create index idx_deals_store_id on public.deals (store_id);
create index idx_deals_household_synced on public.deals (household_id, synced_at desc);
create index idx_deals_created_by on public.deals (created_by);
create unique index idx_deals_household_external_unique
  on public.deals (household_id, external_id)
  where household_id is not null and external_id is not null;

create index idx_price_history_household_observed on public.price_history (household_id, observed_at desc);
create index idx_price_history_store_id on public.price_history (store_id);
create index idx_price_history_deal_id on public.price_history (deal_id);

-- updated_at trigger on deals
create trigger set_deals_updated_at
  before update on public.deals
  for each row execute function private.set_updated_at();

-- Enable RLS on all new tables
alter table public.stores enable row level security;
alter table public.deals enable row level security;
alter table public.price_history enable row level security;

-- Lock down privileges
revoke all on table public.stores from anon;
revoke all on table public.deals from anon;
revoke all on table public.price_history from anon;

grant select on table public.stores to authenticated;
grant select, insert, update, delete on table public.deals to authenticated;
grant select, insert on table public.price_history to authenticated;

-- RLS Policies: stores (read-only shared catalog for authenticated users)
create policy "stores_select_authenticated"
  on public.stores for select
  to authenticated
  using (true);

-- RLS Policies: deals
create policy "deals_select_household_or_global"
  on public.deals for select
  to authenticated
  using (
    household_id is null
    or (select private.is_household_member(household_id))
  );

create policy "deals_insert_household"
  on public.deals for insert
  to authenticated
  with check (
    household_id is not null
    and (select private.is_household_member(household_id))
    and (created_by is null or created_by = (select auth.uid()))
  );

create policy "deals_update_household"
  on public.deals for update
  to authenticated
  using (
    household_id is not null
    and (select private.is_household_member(household_id))
  )
  with check (
    household_id is not null
    and (select private.is_household_member(household_id))
  );

create policy "deals_delete_household"
  on public.deals for delete
  to authenticated
  using (
    household_id is not null
    and (select private.is_household_member(household_id))
  );

-- RLS Policies: price_history
create policy "price_history_select_household"
  on public.price_history for select
  to authenticated
  using ((select private.is_household_member(household_id)));

create policy "price_history_insert_household"
  on public.price_history for insert
  to authenticated
  with check ((select private.is_household_member(household_id)));

-- Seed canonical store catalog
insert into public.stores (slug, name, category, retailer_key, requires_membership)
values
  ('costco', 'Costco', 'warehouse_club', 'costco', true),
  ('sams-club', 'Sam''s Club', 'warehouse_club', 'sam''s club', true),
  ('bjs', 'BJ''s Wholesale Club', 'warehouse_club', 'bj''s', true),
  ('kroger', 'Kroger', 'grocery_loyalty', 'kroger', false),
  ('walmart', 'Walmart', 'grocery_loyalty', 'walmart', false),
  ('target', 'Target', 'grocery_loyalty', 'target', false),
  ('whole-foods', 'Amazon Prime / Whole Foods', 'delivery_plan', 'whole foods', false),
  ('safeway', 'Safeway / Albertsons', 'grocery_loyalty', 'safeway', false),
  ('aldi', 'Aldi', 'grocery_loyalty', 'aldi', false)
on conflict (slug) do nothing;
