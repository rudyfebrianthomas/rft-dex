import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';
import { memo, useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { BoxLayout, PokemonBoxChunk } from '@/types/app';
import type { LivingDexSlotEntry } from '@/types/pokemon';

const GEN1_GEN2_GAME_IDS = new Set(['rb', 'y', 'gs', 'c']);
const GEN1_GEN2_BOX_LAYOUT: BoxLayout = { columns: 5, size: 20 };
const DEFAULT_BOX_LAYOUT: BoxLayout = { columns: 6, size: 30 };
const BOX_SLOT_HEIGHT_CLASS = 'h-[86px] sm:h-[98px] lg:h-[108px]';
const SpriteImage = cssInterop(Image, { className: 'style' });

/** Returns PC box grid dimensions (5x4 for Gen I/II, 6x5 for Gen III+). */
export function getBoxLayout(gameId: string): BoxLayout {
  return GEN1_GEN2_GAME_IDS.has(gameId) ? GEN1_GEN2_BOX_LAYOUT : DEFAULT_BOX_LAYOUT;
}

const BoxSlot = memo(function BoxSlot({
  entry,
  caught,
  columns,
  onToggle,
}: {
  entry?: LivingDexSlotEntry;
  caught: boolean;
  columns: number;
  onToggle: (slotKey: string) => void;
}) {
  if (!entry) {
    return (
      <View style={{ width: `${100 / columns}%` }} className="p-0.5">
        <View
          className={[
            BOX_SLOT_HEIGHT_CLASS,
            'items-center justify-center rounded-lg border border-dashed border-zinc-300/80 dark:border-zinc-800/70',
          ].join(' ')}
        />
      </View>
    );
  }

  return (
    <View style={{ width: `${100 / columns}%` }} className="min-w-0 p-0.5">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${entry.dexNumber} ${entry.name}, ${caught ? 'caught' : 'not caught'}`}
        accessibilityState={{ selected: caught }}
        onPress={() => onToggle(entry.slotKey)}
        className={[
          BOX_SLOT_HEIGHT_CLASS,
          'w-full min-w-0 cursor-pointer items-center justify-start overflow-hidden rounded-lg border px-1.5 pb-1 pt-1.5 active:opacity-80 lg:pb-1.5',
          caught
            ? 'border-emerald-500/70 bg-emerald-500/15 dark:border-emerald-400/60 dark:bg-emerald-500/20'
            : 'border-zinc-300/90 bg-zinc-100/75 dark:border-zinc-800 dark:bg-zinc-950/60',
        ].join(' ')}>
        <SpriteImage
          source={{ uri: entry.spriteUrl }}
          contentFit="contain"
          recyclingKey={entry.slotKey}
          accessible={false}
          className={[
            'size-10 max-w-full sm:size-12 lg:size-14',
            !caught && 'opacity-45',
          ]
            .filter(Boolean)
            .join(' ')}
        />
        <View className="mt-0.5 w-full min-w-0 items-center">
          <ThemedText
            numberOfLines={1}
            ellipsizeMode="tail"
            themeColor="textSecondary"
            className="w-full text-center text-[9px] font-medium leading-[10px] tabular-nums sm:leading-[11px] lg:text-[10px] lg:leading-3">
            {entry.dexNumber}
          </ThemedText>
          <ThemedText
            numberOfLines={2}
            ellipsizeMode="tail"
            className="w-full text-center text-[9px] font-semibold leading-[11px] sm:text-[10px] sm:leading-3">
            {entry.name}
          </ThemedText>
        </View>
      </Pressable>
    </View>
  );
});

export type BoxCardProps = {
  box: PokemonBoxChunk;
  boxLayout: BoxLayout;
  caughtSet: ReadonlySet<string>;
  onToggleSlot: (slotKey: string) => void;
  onToggleAllInBox: (entries: readonly LivingDexSlotEntry[], caught: boolean) => void;
};

/** Single PC box card displaying slots, completion badge, and box-level mark-all button. */
export const BoxCard = memo(function BoxCard({
  box,
  boxLayout,
  caughtSet,
  onToggleSlot,
  onToggleAllInBox,
}: BoxCardProps) {
  const theme = useTheme();
  const caughtInBox = box.entries.reduce(
    (count, entry) => (caughtSet.has(entry.slotKey) ? count + 1 : count),
    0
  );
  const allCaughtInBox = box.entries.length > 0 && caughtInBox === box.entries.length;
  const slots = useMemo(
    () => Array.from({ length: boxLayout.size }, (_, index) => box.entries[index]),
    [box.entries, boxLayout.size]
  );

  return (
    <View className="overflow-hidden rounded-2xl border border-zinc-300 bg-white/95 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/95">
      <View className="flex-row items-center justify-between border-b border-zinc-200 bg-zinc-100/70 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60">
        <View className="flex-row items-baseline gap-2">
          <ThemedText className="text-sm font-bold leading-5">
            Box {box.boxNumber}
          </ThemedText>
          <ThemedText themeColor="textSecondary" className="text-xs font-medium tabular-nums">
            {box.rangeLabel}
          </ThemedText>
        </View>
        <View className="flex-row items-center gap-2">
          <View className="rounded-full bg-red-50 px-2.5 py-0.5 dark:bg-[#3B1115]">
            <ThemedText themeColor="accentText" className="text-xs font-bold tabular-nums">
              {caughtInBox}/{box.entries.length}
            </ThemedText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              allCaughtInBox
                ? `Unmark all Pokemon in Box ${box.boxNumber}`
                : `Mark all Pokemon in Box ${box.boxNumber} as caught`
            }
            accessibilityState={{ checked: allCaughtInBox }}
            hitSlop={6}
            onPress={() => onToggleAllInBox(box.entries, !allCaughtInBox)}
            className="size-7 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white active:opacity-75 dark:border-zinc-700 dark:bg-zinc-900">
            <MaterialCommunityIcons
              name={allCaughtInBox ? 'checkbox-multiple-marked' : 'checkbox-multiple-blank-outline'}
              size={16}
              color={allCaughtInBox ? '#10B981' : theme.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      <View className="flex-row flex-wrap p-2">
        {slots.map((entry, slotIndex) => (
          <BoxSlot
            key={entry ? entry.slotKey : `empty-${box.boxNumber}-${slotIndex}`}
            entry={entry}
            caught={entry ? caughtSet.has(entry.slotKey) : false}
            columns={boxLayout.columns}
            onToggle={onToggleSlot}
          />
        ))}
      </View>
    </View>
  );
});
