import { findDexMode } from '@/constants/dex-modes';
import type { LivingDexTracker } from '@/types/pokemon';

export const LIVING_DEX_TABLE_NAME = 'living_dex_trackers';
export const LIVING_DEX_COLUMNS =
  'id, name, game_id, dex_mode, is_shiny, is_pinned, sort_order, caught_species_ids, caught_slot_keys, created_at';

export type RemoteTrackerRow = {
  id: string;
  name: string;
  game_id: string;
  dex_mode: string | null;
  is_shiny: boolean | null;
  is_pinned: boolean | null;
  sort_order: number | null;
  caught_species_ids: number[] | null;
  caught_slot_keys: string[] | null;
  created_at: number;
};

/** Sorts Living Dex trackers pinned-first, then custom sortOrder ascending, then newest first. */
export function sortTrackersList(items: readonly LivingDexTracker[]): LivingDexTracker[] {
  return [...items].sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return b.createdAt - a.createdAt;
  });
}

/** Maps a Supabase tracker row into the normalized client model. */
export function mapRemoteTrackerRow(row: RemoteTrackerRow): LivingDexTracker {
  const slotKeys =
    row.caught_slot_keys && row.caught_slot_keys.length > 0
      ? row.caught_slot_keys
      : (row.caught_species_ids ?? []).map(String);

  return {
    id: row.id,
    name: row.name,
    gameId: row.game_id,
    dexMode: findDexMode(row.dex_mode).id,
    isShiny: Boolean(row.is_shiny),
    isPinned: Boolean(row.is_pinned),
    sortOrder: Number(row.sort_order) || 0,
    caughtSlotKeys: slotKeys,
    createdAt: Number(row.created_at) || Date.now(),
  };
}

/** Computes updated sortOrder indices when shifting a tracker up/down within its pin group. */
export function computeReorderedPinGroup(
  items: readonly LivingDexTracker[],
  trackerId: string,
  direction: 'up' | 'down'
): LivingDexTracker[] | null {
  const snapshot = sortTrackersList(items);
  const target = snapshot.find((item) => item.id === trackerId);
  if (!target) {
    return null;
  }

  const group = snapshot.filter((item) => item.isPinned === target.isPinned);
  const groupIdx = group.findIndex((item) => item.id === trackerId);
  const swapIdx = direction === 'up' ? groupIdx - 1 : groupIdx + 1;
  if (groupIdx < 0 || swapIdx < 0 || swapIdx >= group.length) {
    return null;
  }

  const reorderedGroup = [...group];
  const [moved] = reorderedGroup.splice(groupIdx, 1);
  reorderedGroup.splice(swapIdx, 0, moved);
  return reorderedGroup;
}
