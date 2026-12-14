import {
  computeReorderedPinGroup,
  mapRemoteTrackerRow,
  sortTrackersList,
} from '@/lib/living-dex-trackers';
import type { LivingDexTracker } from '@/types/pokemon';

describe('lib/living-dex-trackers', () => {
  it('maps remote row including legacy caught_species_ids fallback', () => {
    const legacy = mapRemoteTrackerRow({
      id: '1',
      name: 'Legacy',
      game_id: 'rb',
      dex_mode: null,
      is_shiny: null,
      is_pinned: null,
      sort_order: null,
      caught_species_ids: [1, 4],
      caught_slot_keys: null,
      created_at: 100,
    });
    expect(legacy.dexMode).toBe('living');
    expect(legacy.isShiny).toBe(false);
    expect(legacy.isPinned).toBe(false);
    expect(legacy.caughtSlotKeys).toEqual(['1', '4']);
  });

  it('sorts pinned first, then sortOrder ascending, then newest createdAt', () => {
    const items: LivingDexTracker[] = [
      { id: 'a', name: 'A', gameId: 'rb', dexMode: 'living', isShiny: false, isPinned: false, sortOrder: 1, caughtSlotKeys: [], createdAt: 10 },
      { id: 'b', name: 'B', gameId: 'sv', dexMode: 'living', isShiny: true, isPinned: true, sortOrder: 2, caughtSlotKeys: [], createdAt: 5 },
      { id: 'c', name: 'C', gameId: 'sv', dexMode: 'living', isShiny: false, isPinned: false, sortOrder: 0, caughtSlotKeys: [], createdAt: 20 },
    ];
    expect(sortTrackersList(items).map((t) => t.id)).toEqual(['b', 'c', 'a']);
  });

  it('reorders within same pin group and rejects invalid bounds', () => {
    const items: LivingDexTracker[] = [
      { id: 'p1', name: 'P1', gameId: 'rb', dexMode: 'living', isShiny: false, isPinned: true, sortOrder: 0, caughtSlotKeys: [], createdAt: 1 },
      { id: 'u1', name: 'U1', gameId: 'rb', dexMode: 'living', isShiny: false, isPinned: false, sortOrder: 0, caughtSlotKeys: [], createdAt: 1 },
      { id: 'u2', name: 'U2', gameId: 'sv', dexMode: 'living', isShiny: false, isPinned: false, sortOrder: 1, caughtSlotKeys: [], createdAt: 2 },
    ];
    expect(computeReorderedPinGroup(items, 'p1', 'up')).toBeNull();
    expect(computeReorderedPinGroup(items, 'u2', 'up')?.map((t) => t.id)).toEqual(['u2', 'u1']);
  });
});
