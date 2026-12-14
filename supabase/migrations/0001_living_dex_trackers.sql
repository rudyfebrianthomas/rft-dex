-- Living Dex cross-device sync table and strict per-user RLS policies.
-- Run this once in your Supabase Dashboard -> SQL Editor.

create table if not exists public.living_dex_trackers (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  game_id text not null,
  caught_species_ids integer[] not null default '{}',
  created_at bigint not null,
  updated_at timestamptz not null default now()
);

create index if not exists living_dex_trackers_user_idx
  on public.living_dex_trackers (user_id, created_at desc);

alter table public.living_dex_trackers enable row level security;

revoke all on table public.living_dex_trackers from anon, public;
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.living_dex_trackers to authenticated;

drop policy if exists "Users can view own living dex trackers" on public.living_dex_trackers;
create policy "Users can view own living dex trackers"
  on public.living_dex_trackers
  for select
  to authenticated
  using ( (select auth.uid()) = user_id );

drop policy if exists "Users can insert own living dex trackers" on public.living_dex_trackers;
create policy "Users can insert own living dex trackers"
  on public.living_dex_trackers
  for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

drop policy if exists "Users can update own living dex trackers" on public.living_dex_trackers;
create policy "Users can update own living dex trackers"
  on public.living_dex_trackers
  for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

drop policy if exists "Users can delete own living dex trackers" on public.living_dex_trackers;
create policy "Users can delete own living dex trackers"
  on public.living_dex_trackers
  for delete
  to authenticated
  using ( (select auth.uid()) = user_id );
