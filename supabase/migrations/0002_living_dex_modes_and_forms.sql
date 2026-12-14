-- Add dex mode and string slot keys for Living Dex variants (forms, gender diffs, final evolutions).
-- Run this once in your Supabase Dashboard -> SQL Editor.

alter table public.living_dex_trackers
  add column if not exists dex_mode text not null default 'living',
  add column if not exists caught_slot_keys text[] not null default '{}';

update public.living_dex_trackers
set caught_slot_keys = coalesce(
  (
    select array_agg(id::text)
    from unnest(caught_species_ids) as id
  ),
  '{}'
)
where coalesce(array_length(caught_slot_keys, 1), 0) = 0
  and coalesce(array_length(caught_species_ids, 1), 0) > 0;
