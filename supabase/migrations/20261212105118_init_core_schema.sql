-- Private schema for internal RLS helper and trigger functions (not exposed via Data API)
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Generic updated_at trigger function
create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Core tables
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '' check (char_length(full_name) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.households (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) between 1 and 100),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.household_members (
  id bigint generated always as identity primary key,
  household_id bigint not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique (household_id, user_id)
);

create table public.memberships (
  id bigint generated always as identity primary key,
  household_id bigint not null references public.households(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  store_name text not null check (char_length(trim(store_name)) between 1 and 80),
  member_name text not null check (char_length(trim(member_name)) between 1 and 100),
  membership_number text not null check (char_length(trim(membership_number)) between 1 and 100),
  expiration_date date,
  notes text not null default '' check (char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shopping_lists (
  id bigint generated always as identity primary key,
  household_id bigint not null references public.households(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  is_default boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, household_id)
);

create table public.shopping_list_items (
  id bigint generated always as identity primary key,
  shopping_list_id bigint not null,
  household_id bigint not null references public.households(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 100),
  quantity integer not null default 1 check (quantity between 1 and 99),
  store text not null default '' check (char_length(store) <= 80),
  checked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (shopping_list_id, household_id)
    references public.shopping_lists(id, household_id)
    on delete cascade
);

-- Indexes for foreign keys, RLS predicates, and primary query paths
create index idx_households_created_by on public.households (created_by);
create index idx_household_members_user_household on public.household_members (user_id, household_id);
create index idx_memberships_household_created_at on public.memberships (household_id, created_at desc);
create index idx_memberships_created_by on public.memberships (created_by);
create index idx_shopping_lists_household_id on public.shopping_lists (household_id);
create index idx_shopping_lists_created_by on public.shopping_lists (created_by);
create unique index idx_shopping_lists_default_per_household
  on public.shopping_lists (household_id)
  where is_default;
create index idx_shopping_list_items_list_created_at on public.shopping_list_items (shopping_list_id, created_at desc);
create index idx_shopping_list_items_household_checked on public.shopping_list_items (household_id, checked);
create index idx_shopping_list_items_created_by on public.shopping_list_items (created_by);

-- updated_at triggers
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create trigger set_households_updated_at
  before update on public.households
  for each row execute function private.set_updated_at();

create trigger set_memberships_updated_at
  before update on public.memberships
  for each row execute function private.set_updated_at();

create trigger set_shopping_lists_updated_at
  before update on public.shopping_lists
  for each row execute function private.set_updated_at();

create trigger set_shopping_list_items_updated_at
  before update on public.shopping_list_items
  for each row execute function private.set_updated_at();

-- RLS helper functions in non-exposed private schema
create or replace function private.is_household_member(target_household_id bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members hm
    where hm.household_id = target_household_id
      and hm.user_id = (select auth.uid())
  );
$$;

create or replace function private.is_household_admin(target_household_id bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members hm
    where hm.household_id = target_household_id
      and hm.user_id = (select auth.uid())
      and hm.role in ('owner', 'admin')
  );
$$;

create or replace function private.is_household_owner(target_household_id bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members hm
    where hm.household_id = target_household_id
      and hm.user_id = (select auth.uid())
      and hm.role = 'owner'
  );
$$;

create or replace function private.shares_household_with(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members mine
    join public.household_members theirs
      on mine.household_id = theirs.household_id
    where mine.user_id = (select auth.uid())
      and theirs.user_id = target_user_id
  );
$$;

revoke execute on function private.is_household_member(bigint) from public, anon;
revoke execute on function private.is_household_admin(bigint) from public, anon;
revoke execute on function private.is_household_owner(bigint) from public, anon;
revoke execute on function private.shares_household_with(uuid) from public, anon;
grant execute on function private.is_household_member(bigint) to authenticated;
grant execute on function private.is_household_admin(bigint) to authenticated;
grant execute on function private.is_household_owner(bigint) to authenticated;
grant execute on function private.shares_household_with(uuid) to authenticated;

-- Provision profile, default household, and default shopping list on new user signup
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
  v_household_id bigint;
begin
  v_display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'My'
  );

  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, case when v_display_name = 'My' then '' else v_display_name end)
  on conflict (id) do nothing;

  insert into public.households (name, created_by)
  values (
    left(
      case
        when v_display_name = 'My' then 'My Household'
        else v_display_name || '''s Household'
      end,
      100
    ),
    new.id
  )
  returning id into v_household_id;

  insert into public.household_members (household_id, user_id, role)
  values (v_household_id, new.id, 'owner');

  insert into public.shopping_lists (household_id, name, is_default, created_by)
  values (v_household_id, 'Weekly Groceries', true, new.id);

  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Enable Row-Level Security on all exposed tables
alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.memberships enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_list_items enable row level security;

-- Lock down table privileges (no anon access; authenticated governed by RLS)
revoke all on table public.profiles from anon;
revoke all on table public.households from anon;
revoke all on table public.household_members from anon;
revoke all on table public.memberships from anon;
revoke all on table public.shopping_lists from anon;
revoke all on table public.shopping_list_items from anon;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.households to authenticated;
grant select, insert, update, delete on table public.household_members to authenticated;
grant select, insert, update, delete on table public.memberships to authenticated;
grant select, insert, update, delete on table public.shopping_lists to authenticated;
grant select, insert, update, delete on table public.shopping_list_items to authenticated;

-- RLS Policies: profiles
create policy "profiles_select_self_or_household"
  on public.profiles for select
  to authenticated
  using (
    (select auth.uid()) = id
    or (select private.shares_household_with(id))
  );

create policy "profiles_insert_self"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_self"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- RLS Policies: households
create policy "households_select_member"
  on public.households for select
  to authenticated
  using ((select private.is_household_member(id)));

create policy "households_insert_authenticated"
  on public.households for insert
  to authenticated
  with check ((select auth.uid()) = created_by);

create policy "households_update_admin"
  on public.households for update
  to authenticated
  using ((select private.is_household_admin(id)))
  with check ((select private.is_household_admin(id)));

create policy "households_delete_owner"
  on public.households for delete
  to authenticated
  using ((select private.is_household_owner(id)));

-- RLS Policies: household_members
create policy "household_members_select_member"
  on public.household_members for select
  to authenticated
  using ((select private.is_household_member(household_id)));

create policy "household_members_insert_admin_or_creator"
  on public.household_members for insert
  to authenticated
  with check (
    (select private.is_household_admin(household_id))
    or (
      user_id = (select auth.uid())
      and role = 'owner'
      and exists (
        select 1
        from public.households h
        where h.id = household_id
          and h.created_by = (select auth.uid())
      )
    )
  );

create policy "household_members_update_admin"
  on public.household_members for update
  to authenticated
  using ((select private.is_household_admin(household_id)))
  with check ((select private.is_household_admin(household_id)));

create policy "household_members_delete_admin_or_self"
  on public.household_members for delete
  to authenticated
  using (
    (select private.is_household_admin(household_id))
    or user_id = (select auth.uid())
  );

-- RLS Policies: memberships
create policy "memberships_select_household"
  on public.memberships for select
  to authenticated
  using ((select private.is_household_member(household_id)));

create policy "memberships_insert_household"
  on public.memberships for insert
  to authenticated
  with check (
    (select private.is_household_member(household_id))
    and (created_by is null or created_by = (select auth.uid()))
  );

create policy "memberships_update_household"
  on public.memberships for update
  to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));

create policy "memberships_delete_household"
  on public.memberships for delete
  to authenticated
  using ((select private.is_household_member(household_id)));

-- RLS Policies: shopping_lists
create policy "shopping_lists_select_household"
  on public.shopping_lists for select
  to authenticated
  using ((select private.is_household_member(household_id)));

create policy "shopping_lists_insert_household"
  on public.shopping_lists for insert
  to authenticated
  with check (
    (select private.is_household_member(household_id))
    and (created_by is null or created_by = (select auth.uid()))
  );

create policy "shopping_lists_update_household"
  on public.shopping_lists for update
  to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));

create policy "shopping_lists_delete_household"
  on public.shopping_lists for delete
  to authenticated
  using ((select private.is_household_member(household_id)));

-- RLS Policies: shopping_list_items
create policy "shopping_list_items_select_household"
  on public.shopping_list_items for select
  to authenticated
  using ((select private.is_household_member(household_id)));

create policy "shopping_list_items_insert_household"
  on public.shopping_list_items for insert
  to authenticated
  with check (
    (select private.is_household_member(household_id))
    and (created_by is null or created_by = (select auth.uid()))
  );

create policy "shopping_list_items_update_household"
  on public.shopping_list_items for update
  to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));

create policy "shopping_list_items_delete_household"
  on public.shopping_list_items for delete
  to authenticated
  using ((select private.is_household_member(household_id)));

-- Enable Supabase Realtime on shopping_list_items for shared household lists
alter publication supabase_realtime add table public.shopping_list_items;
