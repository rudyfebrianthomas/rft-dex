import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { GamePillBadge } from '@/components/game-pill-badge';
import { ThemedText } from '@/components/themed-text';
import { findDexMode } from '@/constants/dex-modes';
import { findGameById } from '@/constants/games';
import { useLivingDexEntries } from '@/hooks/use-living-dex-entries';
import { useTheme } from '@/hooks/use-theme';
import type { LivingDexTracker } from '@/types/pokemon';

export type TrackerListCardProps = {
  tracker: LivingDexTracker;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onSelect: (tracker: LivingDexTracker) => void;
  onTogglePin: (trackerId: string) => void;
  onMove: (trackerId: string, direction: 'up' | 'down') => void;
  onRequestRename: (tracker: LivingDexTracker) => void;
  onRequestDelete: (tracker: LivingDexTracker) => void;
};

/** Card showing tracker progress, badges, and quick pin/reorder/rename/delete actions. */
export function TrackerListCard({
  tracker,
  canMoveUp,
  canMoveDown,
  onSelect,
  onTogglePin,
  onMove,
  onRequestRename,
  onRequestDelete,
}: TrackerListCardProps) {
  const theme = useTheme();
  const game = useMemo(() => findGameById(tracker.gameId), [tracker.gameId]);
  const dexMode = useMemo(() => findDexMode(tracker.dexMode), [tracker.dexMode]);
  const { entries } = useLivingDexEntries(game, tracker.dexMode, tracker.isShiny);

  const caughtCount = useMemo(() => {
    if (entries.length === 0) {
      return tracker.caughtSlotKeys.length;
    }
    const caughtSet = new Set(tracker.caughtSlotKeys);
    return entries.reduce(
      (count, entry) => (caughtSet.has(entry.slotKey) ? count + 1 : count),
      0
    );
  }, [entries, tracker.caughtSlotKeys]);

  const totalCount = entries.length;
  const progressPct = totalCount > 0 ? Math.round((caughtCount / totalCount) * 100) : 0;

  return (
    <View
      className={[
        'overflow-hidden rounded-2xl border bg-white dark:bg-zinc-900',
        tracker.isPinned
          ? 'border-amber-400/80 dark:border-amber-600/60'
          : 'border-zinc-200 dark:border-zinc-800',
      ].join(' ')}>
      <View className="flex-row items-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${tracker.name}, ${dexMode.label}${
            tracker.isShiny ? ', Shiny' : ''
          }, ${game.title}, ${
            totalCount > 0 ? `${caughtCount} of ${totalCount}` : `${caughtCount}`
          } caught`}
          onPress={() => onSelect(tracker)}
          className="flex-1 cursor-pointer flex-row items-center gap-3 py-3.5 pl-3.5 pr-2 active:opacity-85">
          <GamePillBadge
            game={game}
            borderClassName="border-zinc-300 dark:border-zinc-700"
            className="h-10 min-w-[54px]"
          />

          <View className="flex-1 gap-1">
            <View className="flex-row flex-wrap items-center gap-1.5">
              {tracker.isPinned && (
                <MaterialCommunityIcons name="pin" size={13} color="#D97706" />
              )}
              <ThemedText numberOfLines={1} className="shrink text-[15px] font-bold leading-5">
                {tracker.name}
              </ThemedText>
              <View className="flex-row items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 dark:bg-[#3B1115]">
                <MaterialCommunityIcons name={dexMode.icon} size={11} color={theme.accent} />
                <ThemedText themeColor="accentText" className="text-[10px] font-bold leading-3">
                  {dexMode.shortLabel}
                </ThemedText>
              </View>
              {tracker.isShiny && (
                <View className="flex-row items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 dark:bg-amber-950/60">
                  <MaterialCommunityIcons name="shimmer" size={11} color="#D97706" />
                  <ThemedText className="text-[10px] font-bold leading-3 text-amber-800 dark:text-amber-300">
                    Shiny
                  </ThemedText>
                </View>
              )}
            </View>

            <View className="flex-row items-center justify-between gap-2">
              <ThemedText
                numberOfLines={1}
                themeColor="textSecondary"
                className="shrink text-xs leading-4">
                {game.title}
              </ThemedText>
              <ThemedText
                themeColor="textSecondary"
                className="text-xs font-semibold leading-4 tabular-nums">
                {totalCount > 0
                  ? `${caughtCount} / ${totalCount} (${progressPct}%)`
                  : `${caughtCount} caught`}
              </ThemedText>
            </View>

            {totalCount > 0 && (
              <View className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <View
                  className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                  style={{ width: `${Math.min(100, progressPct)}%` }}
                />
              </View>
            )}
          </View>
        </Pressable>

        <View className="flex-row items-center pr-1.5">
          <View className="items-center">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Move ${tracker.name} up`}
              accessibilityState={{ disabled: !canMoveUp }}
              disabled={!canMoveUp}
              hitSlop={4}
              onPress={() => onMove(tracker.id, 'up')}
              className="size-7 cursor-pointer items-center justify-center rounded-lg active:bg-zinc-100 disabled:opacity-25 dark:active:bg-zinc-800">
              <MaterialCommunityIcons
                name="chevron-up"
                size={18}
                color={theme.textSecondary}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Move ${tracker.name} down`}
              accessibilityState={{ disabled: !canMoveDown }}
              disabled={!canMoveDown}
              hitSlop={4}
              onPress={() => onMove(tracker.id, 'down')}
              className="size-7 cursor-pointer items-center justify-center rounded-lg active:bg-zinc-100 disabled:opacity-25 dark:active:bg-zinc-800">
              <MaterialCommunityIcons
                name="chevron-down"
                size={18}
                color={theme.textSecondary}
              />
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tracker.isPinned ? `Unpin ${tracker.name}` : `Pin ${tracker.name}`}
            hitSlop={6}
            onPress={() => onTogglePin(tracker.id)}
            className="size-9 cursor-pointer items-center justify-center rounded-xl active:bg-zinc-100 dark:active:bg-zinc-800">
            <MaterialCommunityIcons
              name={tracker.isPinned ? 'pin' : 'pin-outline'}
              size={18}
              color={tracker.isPinned ? '#D97706' : theme.textSecondary}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Rename ${tracker.name}`}
            hitSlop={6}
            onPress={() => onRequestRename(tracker)}
            className="size-9 cursor-pointer items-center justify-center rounded-xl active:bg-zinc-100 dark:active:bg-zinc-800">
            <MaterialCommunityIcons
              name="pencil-outline"
              size={18}
              color={theme.textSecondary}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${tracker.name}`}
            hitSlop={6}
            onPress={() => onRequestDelete(tracker)}
            className="size-9 cursor-pointer items-center justify-center rounded-xl active:bg-zinc-100 dark:active:bg-zinc-800">
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={18}
              color={theme.textSecondary}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
