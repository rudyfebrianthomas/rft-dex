import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Platform } from 'react-native';

import { useAuth } from '@/context/auth-context';
import {
  computeReorderedPinGroup,
  LIVING_DEX_COLUMNS,
  LIVING_DEX_TABLE_NAME,
  mapRemoteTrackerRow,
  type RemoteTrackerRow,
  sortTrackersList,
} from '@/lib/living-dex-trackers';
import { supabase } from '@/lib/supabase';
import type { SyncStatus } from '@/types/app';
import type { LivingDexMode, LivingDexTracker, PokemonGame } from '@/types/pokemon';

export type { SyncStatus } from '@/types/app';

const EMPTY_TRACKERS: readonly LivingDexTracker[] = [];

type LivingDexContextValue = {
  trackers: readonly LivingDexTracker[];
  syncStatus: SyncStatus;
  syncError: string | null;
  createTracker: (
    name: string,
    game: PokemonGame,
    dexMode: LivingDexMode,
    isShiny?: boolean
  ) => Promise<LivingDexTracker>;
  deleteTracker: (trackerId: string) => Promise<void>;
  renameTracker: (trackerId: string, newName: string) => Promise<void>;
  togglePinTracker: (trackerId: string) => Promise<void>;
  moveTrackerOrder: (trackerId: string, direction: 'up' | 'down') => Promise<void>;
  toggleCaught: (trackerId: string, slotKey: string) => Promise<void>;
  setSlotKeysCaughtBatch: (
    trackerId: string,
    slotKeys: readonly string[],
    caught: boolean
  ) => Promise<void>;
  syncNow: () => Promise<void>;
};

const LivingDexContext = createContext<LivingDexContextValue | null>(null);

/** Stores and syncs Living Dex trackers exclusively in Supabase for the signed-in user. */
export function LivingDexProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [cloudTrackers, setCloudTrackers] = useState<readonly LivingDexTracker[]>(EMPTY_TRACKERS);
  const cloudTrackersRef = useRef<readonly LivingDexTracker[]>(EMPTY_TRACKERS);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    cloudTrackersRef.current = cloudTrackers;
  }, [cloudTrackers]);

  const fetchTrackers = useCallback(async (uid: string) => {
    if (!supabase) {
      return;
    }
    setSyncStatus('syncing');
    setSyncError(null);

    const { data, error } = await supabase
      .from(LIVING_DEX_TABLE_NAME)
      .select(LIVING_DEX_COLUMNS)
      .eq('user_id', uid)
      .order('is_pinned', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      setSyncStatus('error');
      setSyncError(error.message);
      return;
    }

    const rows = sortTrackersList(((data ?? []) as RemoteTrackerRow[]).map(mapRemoteTrackerRow));
    setCloudTrackers(rows);
    setSyncStatus('synced');
    setSyncError(null);
  }, []);

  useEffect(() => {
    if (!userId) {
      return;
    }
    const timer = setTimeout(() => {
      void fetchTrackers(userId);
    }, 0);

    if (Platform.OS === 'web') {
      const handleFocus = () => {
        void fetchTrackers(userId);
      };
      if (typeof window !== 'undefined') {
        window.addEventListener('focus', handleFocus);
        return () => {
          clearTimeout(timer);
          window.removeEventListener('focus', handleFocus);
        };
      }
      return () => clearTimeout(timer);
    }

    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void fetchTrackers(userId);
      }
    });
    return () => {
      clearTimeout(timer);
      appStateSub.remove();
    };
  }, [fetchTrackers, userId]);

  const optimisticUpdateTracker = useCallback(
    async (
      trackerId: string,
      applyLocal: (prev: readonly LivingDexTracker[]) => LivingDexTracker[],
      remotePayload: Record<string, unknown>
    ) => {
      if (!supabase || !userId) {
        return;
      }

      const previous = cloudTrackersRef.current;
      setCloudTrackers(applyLocal);
      setSyncStatus('syncing');
      setSyncError(null);

      const { error } = await supabase
        .from(LIVING_DEX_TABLE_NAME)
        .update({ ...remotePayload, updated_at: new Date().toISOString() })
        .eq('id', trackerId)
        .eq('user_id', userId);

      if (error) {
        setCloudTrackers(previous);
        setSyncStatus('error');
        setSyncError(error.message);
        return;
      }

      setSyncStatus('synced');
      setSyncError(null);
    },
    [userId]
  );

  const createTracker = useCallback(
    async (
      name: string,
      game: PokemonGame,
      dexMode: LivingDexMode,
      isShiny = false
    ): Promise<LivingDexTracker> => {
      if (!supabase || !userId) {
        throw new Error('Log in required to create a Living Dex.');
      }

      const trimmed = name.trim() || game.title;
      const minOrder = cloudTrackersRef.current.reduce(
        (min, item) => Math.min(min, item.sortOrder),
        0
      );
      const newRow = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        user_id: userId,
        name: trimmed,
        game_id: game.id,
        dex_mode: dexMode,
        is_shiny: isShiny,
        is_pinned: false,
        sort_order: minOrder - 1,
        caught_species_ids: [] as number[],
        caught_slot_keys: [] as string[],
        created_at: Date.now(),
        updated_at: new Date().toISOString(),
      };

      setSyncStatus('syncing');
      setSyncError(null);

      const { data, error } = await supabase
        .from(LIVING_DEX_TABLE_NAME)
        .insert(newRow)
        .select(LIVING_DEX_COLUMNS)
        .single();

      if (error || !data) {
        const message = error?.message ?? 'Failed to save Living Dex to Supabase.';
        setSyncStatus('error');
        setSyncError(message);
        throw new Error(message);
      }

      const created = mapRemoteTrackerRow(data as RemoteTrackerRow);
      setCloudTrackers((prev) => sortTrackersList([created, ...prev]));
      setSyncStatus('synced');
      setSyncError(null);
      return created;
    },
    [userId]
  );

  const deleteTracker = useCallback(
    async (trackerId: string) => {
      if (!supabase || !userId) {
        return;
      }

      setSyncStatus('syncing');
      setSyncError(null);

      const { error } = await supabase
        .from(LIVING_DEX_TABLE_NAME)
        .delete()
        .eq('id', trackerId)
        .eq('user_id', userId);

      if (error) {
        setSyncStatus('error');
        setSyncError(error.message);
        return;
      }

      setCloudTrackers((prev) => prev.filter((item) => item.id !== trackerId));
      setSyncStatus('synced');
      setSyncError(null);
    },
    [userId]
  );

  const renameTracker = useCallback(
    async (trackerId: string, newName: string) => {
      const trimmed = newName.trim();
      const target = cloudTrackersRef.current.find((item) => item.id === trackerId);
      if (!target || !trimmed || trimmed === target.name) {
        return;
      }
      await optimisticUpdateTracker(
        trackerId,
        (prev) => prev.map((item) => (item.id === trackerId ? { ...item, name: trimmed } : item)),
        { name: trimmed }
      );
    },
    [optimisticUpdateTracker]
  );

  const togglePinTracker = useCallback(
    async (trackerId: string) => {
      const target = cloudTrackersRef.current.find((item) => item.id === trackerId);
      if (!target) {
        return;
      }
      const nextPinned = !target.isPinned;
      await optimisticUpdateTracker(
        trackerId,
        (prev) =>
          sortTrackersList(
            prev.map((item) =>
              item.id === trackerId ? { ...item, isPinned: nextPinned } : item
            )
          ),
        { is_pinned: nextPinned }
      );
    },
    [optimisticUpdateTracker]
  );

  const moveTrackerOrder = useCallback(
    async (trackerId: string, direction: 'up' | 'down') => {
      if (!supabase || !userId) {
        return;
      }
      const sb = supabase;
      const reorderedGroup = computeReorderedPinGroup(
        cloudTrackersRef.current,
        trackerId,
        direction
      );
      if (!reorderedGroup) {
        return;
      }

      const orderMap = new Map(reorderedGroup.map((item, index) => [item.id, index]));
      const previousList = cloudTrackersRef.current;

      setCloudTrackers((prev) =>
        sortTrackersList(
          prev.map((item) =>
            orderMap.has(item.id) ? { ...item, sortOrder: orderMap.get(item.id)! } : item
          )
        )
      );
      setSyncStatus('syncing');
      setSyncError(null);

      const nowIso = new Date().toISOString();
      const results = await Promise.all(
        reorderedGroup.map((item, index) =>
          sb
            .from(LIVING_DEX_TABLE_NAME)
            .update({ sort_order: index, updated_at: nowIso })
            .eq('id', item.id)
            .eq('user_id', userId)
        )
      );

      const firstError = results.find((res) => res.error)?.error;
      if (firstError) {
        setCloudTrackers(previousList);
        setSyncStatus('error');
        setSyncError(firstError.message);
        return;
      }

      setSyncStatus('synced');
      setSyncError(null);
    },
    [userId]
  );

  const updateCaughtSlots = useCallback(
    async (trackerId: string, computeNextKeys: (previousKeys: readonly string[]) => string[]) => {
      const target = cloudTrackersRef.current.find((item) => item.id === trackerId);
      if (!target) {
        return;
      }
      const nextKeys = computeNextKeys(target.caughtSlotKeys);
      const nextSpeciesIds = nextKeys
        .map((key) => (/^\d+$/.test(key) ? Number(key) : 0))
        .filter((id) => id > 0);

      await optimisticUpdateTracker(
        trackerId,
        (prev) =>
          prev.map((item) =>
            item.id === trackerId ? { ...item, caughtSlotKeys: nextKeys } : item
          ),
        { caught_slot_keys: nextKeys, caught_species_ids: nextSpeciesIds }
      );
    },
    [optimisticUpdateTracker]
  );

  const toggleCaught = useCallback(
    async (trackerId: string, slotKey: string) => {
      await updateCaughtSlots(trackerId, (previousKeys) =>
        previousKeys.includes(slotKey)
          ? previousKeys.filter((key) => key !== slotKey)
          : [...previousKeys, slotKey]
      );
    },
    [updateCaughtSlots]
  );

  const setSlotKeysCaughtBatch = useCallback(
    async (trackerId: string, slotKeys: readonly string[], caught: boolean) => {
      if (slotKeys.length === 0) {
        return;
      }
      await updateCaughtSlots(trackerId, (previousKeys) => {
        const nextSet = new Set(previousKeys);
        for (const key of slotKeys) {
          if (caught) {
            nextSet.add(key);
          } else {
            nextSet.delete(key);
          }
        }
        return Array.from(nextSet);
      });
    },
    [updateCaughtSlots]
  );

  const syncNow = useCallback(async () => {
    if (!userId) {
      return;
    }
    await fetchTrackers(userId);
  }, [fetchTrackers, userId]);

  const value = useMemo(
    () => ({
      trackers: userId ? cloudTrackers : EMPTY_TRACKERS,
      syncStatus: userId ? syncStatus : 'idle',
      syncError: userId ? syncError : null,
      createTracker,
      deleteTracker,
      renameTracker,
      togglePinTracker,
      moveTrackerOrder,
      toggleCaught,
      setSlotKeysCaughtBatch,
      syncNow,
    }),
    [
      cloudTrackers,
      createTracker,
      deleteTracker,
      moveTrackerOrder,
      renameTracker,
      setSlotKeysCaughtBatch,
      syncError,
      syncNow,
      syncStatus,
      toggleCaught,
      togglePinTracker,
      userId,
    ]
  );

  return <LivingDexContext.Provider value={value}>{children}</LivingDexContext.Provider>;
}

export function useLivingDex(): LivingDexContextValue {
  const context = useContext(LivingDexContext);
  if (!context) {
    throw new Error('useLivingDex must be used inside LivingDexProvider');
  }
  return context;
}
