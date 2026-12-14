-- Add Shiny Living Dex flag, pinning, and custom ordering for Living Dex trackers.
-- Run this once in your Supabase Dashboard -> SQL Editor.

alter table public.living_dex_trackers
  add column if not exists is_shiny boolean not null default false,
  add column if not exists is_pinned boolean not null default false,
  add column if not exists sort_order integer not null default 0;
