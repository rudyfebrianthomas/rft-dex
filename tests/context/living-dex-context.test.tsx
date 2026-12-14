import { act, renderHook, waitFor } from '@testing-library/react-native';

import { findGameById } from '@/constants/games';

const mockUseAuth = jest.fn();
jest.mock('@/context/auth-context', () => ({
  useAuth: () => mockUseAuth(),
}));

const mockDb = {
  selectRows: [] as Record<string, unknown>[],
  selectError: null as { message: string } | null,
  insertResult: {
    data: null as Record<string, unknown> | null,
    error: null as { message: string } | null,
  },
  updateError: null as { message: string } | null,
  deleteError: null as { message: string } | null,
};

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => {
        const chain: {
          eq: () => typeof chain;
          order: () => {
            order: () => {
              order: () => Promise<{ data: Record<string, unknown>[]; error: { message: string } | null }>;
            };
          };
        } = {
          eq: jest.fn(() => chain),
          order: jest.fn(() => ({
            order: jest.fn(() => ({
              order: jest.fn(async () => ({
                data: mockDb.selectRows,
                error: mockDb.selectError,
              })),
            })),
          })),
        };
        return chain;
      }),
      insert: jest.fn((row: Record<string, unknown>) => ({
        select: jest.fn(() => ({
          single: jest.fn(async () => {
            if (mockDb.insertResult.error) {
              return mockDb.insertResult;
            }
            return {
              data: mockDb.insertResult.data ?? { ...row },
              error: null,
            };
          }),
        })),
      })),
      update: jest.fn(() => {
        const updateChain: {
          eq: () => typeof updateChain;
          then: Promise<{ error: { message: string } | null }>['then'];
        } = {
          eq: () => updateChain,
          then: (resolve, reject) =>
            Promise.resolve({ error: mockDb.updateError }).then(resolve, reject),
        };
        return updateChain;
      }),
      delete: jest.fn(() => {
        const deleteChain: {
          eq: () => typeof deleteChain;
          then: Promise<{ error: { message: string } | null }>['then'];
        } = {
          eq: () => deleteChain,
          then: (resolve, reject) =>
            Promise.resolve({ error: mockDb.deleteError }).then(resolve, reject),
        };
        return deleteChain;
      }),
    })),
  },
}));

import { LivingDexProvider, useLivingDex } from '@/context/living-dex-context';

describe('context/living-dex-context', () => {
  beforeEach(() => {
    mockDb.selectRows = [
      {
        id: 't1',
        name: 'Kanto Living',
        game_id: 'rb',
        dex_mode: 'living',
        is_shiny: false,
        is_pinned: false,
        sort_order: 1,
        caught_species_ids: [1],
        caught_slot_keys: ['1'],
        created_at: 1000,
      },
      {
        id: 't2',
        name: 'Pinned Shiny',
        game_id: 'sv',
        dex_mode: 'living-form',
        is_shiny: true,
        is_pinned: true,
        sort_order: 0,
        caught_species_ids: [],
        caught_slot_keys: [],
        created_at: 2000,
      },
    ];
    mockDb.selectError = null;
    mockDb.insertResult = { data: null, error: null };
    mockDb.updateError = null;
    mockDb.deleteError = null;
    mockUseAuth.mockReturnValue({ user: { id: 'u1', email: 'me@example.com' } });
  });

  it('throws outside provider and rejects createTracker when signed out', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useLivingDex())).rejects.toThrow(
      'useLivingDex must be used inside LivingDexProvider'
    );
    spy.mockRestore();

    mockUseAuth.mockReturnValue({ user: null });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <LivingDexProvider>{children}</LivingDexProvider>
    );
    const { result } = await renderHook(() => useLivingDex(), { wrapper });
    expect(result.current.trackers).toEqual([]);
    await expect(
      result.current.createTracker('Test', findGameById('rb'), 'living', false)
    ).rejects.toThrow('Log in required');
  });

  it('loads pinned-first sorted trackers, supports create, rename, pin, reorder, catch toggle, and delete', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <LivingDexProvider>{children}</LivingDexProvider>
    );
    const { result } = await renderHook(() => useLivingDex(), { wrapper });

    await waitFor(() => {
      expect(result.current.syncStatus).toBe('synced');
      expect(result.current.trackers).toHaveLength(2);
    });
    expect(result.current.trackers[0].id).toBe('t2');
    expect(result.current.trackers[0].isShiny).toBe(true);

    // Create tracker
    await act(async () => {
      await result.current.createTracker('New Run', findGameById('sv'), 'final-form', true);
    });
    expect(result.current.trackers).toHaveLength(3);

    // Rename tracker
    await act(async () => {
      await result.current.renameTracker('t1', 'Kanto Updated');
    });
    expect(result.current.trackers.find((t) => t.id === 't1')?.name).toBe('Kanto Updated');

    // Toggle caught slot + batch toggle
    await act(async () => {
      await result.current.toggleCaught('t1', '25');
    });
    expect(result.current.trackers.find((t) => t.id === 't1')?.caughtSlotKeys).toEqual(['1', '25']);

    await act(async () => {
      await result.current.setSlotKeysCaughtBatch('t1', ['25', '26'], false);
    });
    expect(result.current.trackers.find((t) => t.id === 't1')?.caughtSlotKeys).toEqual(['1']);

    // Pin and rollback on error
    mockDb.updateError = { message: 'RLS blocked' };
    await act(async () => {
      await result.current.togglePinTracker('t1');
    });
    expect(result.current.syncStatus).toBe('error');
    expect(result.current.trackers.find((t) => t.id === 't1')?.isPinned).toBe(false);

    mockDb.updateError = null;
    await act(async () => {
      await result.current.togglePinTracker('t1');
    });
    expect(result.current.trackers.find((t) => t.id === 't1')?.isPinned).toBe(true);

    // Reorder within pinned group
    const beforeFirstId = result.current.trackers[0].id;
    const beforeSecondId = result.current.trackers[1].id;
    await act(async () => {
      await result.current.moveTrackerOrder(beforeSecondId, 'up');
    });
    expect(result.current.trackers[0].id).toBe(beforeSecondId);
    expect(result.current.trackers[1].id).toBe(beforeFirstId);

    // Delete tracker
    await act(async () => {
      await result.current.deleteTracker('t1');
    });
    expect(result.current.trackers.some((t) => t.id === 't1')).toBe(false);
  });
});
