import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BoxPickerModal } from '@/components/box-picker-modal';
import { BoxCard, getBoxLayout } from '@/components/living-dex-box-card';
import { PokeballLoader } from '@/components/pokeball-loader';
import { ThemedText } from '@/components/themed-text';
import { findDexMode } from '@/constants/dex-modes';
import { findGameById } from '@/constants/games';
import { useLivingDex } from '@/context/living-dex-context';
import { useIsClient } from '@/hooks/use-is-client';
import { useLivingDexEntries } from '@/hooks/use-living-dex-entries';
import { useTheme } from '@/hooks/use-theme';
import type { PokemonBoxChunk } from '@/types/app';
import type { LivingDexSlotEntry, LivingDexTracker } from '@/types/pokemon';

const WEB_WIDE_BREAKPOINT = 768;
const WEB_THREE_COL_BREAKPOINT = 1280;

export type LivingDexBoxesProps = {
  tracker: LivingDexTracker;
};

/** Living Dex boxes view (5x4 for Gen I/II, 6x5 for Gen III+): swipeable on mobile, multi-box grid on web. */
export function LivingDexBoxes({ tracker }: LivingDexBoxesProps) {
  const game = useMemo(() => findGameById(tracker.gameId), [tracker.gameId]);
  const dexMode = useMemo(() => findDexMode(tracker.dexMode), [tracker.dexMode]);
  const boxLayout = useMemo(() => getBoxLayout(tracker.gameId), [tracker.gameId]);
  const { entries: pokemon, loading, error, reload } = useLivingDexEntries(
    game,
    tracker.dexMode,
    tracker.isShiny
  );
  const { toggleCaught, setSlotKeysCaughtBatch } = useLivingDex();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isClient = useIsClient();
  const { width: windowWidth } = useWindowDimensions();
  const [containerWidth, setContainerWidth] = useState(windowWidth);
  const [activeBoxIndex, setActiveBoxIndex] = useState(0);
  const [boxPickerOpen, setBoxPickerOpen] = useState(false);
  const listRef = useRef<FlatList<PokemonBoxChunk>>(null);

  const isWideWeb = Platform.OS === 'web' && isClient && windowWidth >= WEB_WIDE_BREAKPOINT;
  const webBoxColumns = windowWidth >= WEB_THREE_COL_BREAKPOINT ? 3 : 2;

  const caughtSet = useMemo(
    () => new Set<string>(tracker.caughtSlotKeys),
    [tracker.caughtSlotKeys]
  );

  const boxes = useMemo<PokemonBoxChunk[]>(() => {
    const chunks: PokemonBoxChunk[] = [];
    for (let i = 0; i < pokemon.length; i += boxLayout.size) {
      const slice = pokemon.slice(i, i + boxLayout.size);
      const first = slice[0];
      const last = slice[slice.length - 1];
      chunks.push({
        boxNumber: chunks.length + 1,
        rangeLabel: first && last ? `${first.dexNumber}–${last.dexNumber}` : '',
        entries: slice,
      });
    }
    return chunks;
  }, [pokemon, boxLayout.size]);

  const totalCaught = useMemo(
    () => pokemon.reduce((count, entry) => (caughtSet.has(entry.slotKey) ? count + 1 : count), 0),
    [caughtSet, pokemon]
  );

  const handleToggleSlot = useCallback(
    (slotKey: string) => {
      toggleCaught(tracker.id, slotKey);
    },
    [toggleCaught, tracker.id]
  );

  const handleToggleAllInBox = useCallback(
    (entries: readonly LivingDexSlotEntry[], caught: boolean) => {
      void setSlotKeysCaughtBatch(
        tracker.id,
        entries.map((entry) => entry.slotKey),
        caught
      );
    },
    [setSlotKeysCaughtBatch, tracker.id]
  );

  const pageWidth = containerWidth > 0 ? containerWidth : windowWidth;
  const safeBoxIndex = Math.min(activeBoxIndex, Math.max(0, boxes.length - 1));

  const goToBox = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(boxes.length - 1, nextIndex));
      const animated = Math.abs(clamped - safeBoxIndex) <= 2;
      setActiveBoxIndex(clamped);
      listRef.current?.scrollToOffset({ offset: clamped * pageWidth, animated });
    },
    [boxes.length, pageWidth, safeBoxIndex]
  );

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (pageWidth <= 0) {
        return;
      }
      const nextIndex = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
      setActiveBoxIndex(Math.max(0, Math.min(boxes.length - 1, nextIndex)));
    },
    [boxes.length, pageWidth]
  );

  if (loading && pokemon.length === 0) {
    return <PokeballLoader label={`Loading ${game.title} boxes...`} />;
  }

  if (error && pokemon.length === 0) {
    return (
      <View
        className="flex-1 items-center justify-center gap-2 px-6"
        accessibilityRole="alert"
        accessibilityLiveRegion="polite">
        <ThemedText type="smallBold">Could not load {game.title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" className="text-center">
          {error}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retry loading boxes"
          onPress={reload}
          className="mt-1 min-h-11 min-w-[112px] cursor-pointer items-center justify-center rounded-xl bg-red-600 px-6 py-2 active:bg-red-700 dark:bg-red-700">
          <ThemedText themeColor="onHeader" className="text-[15px] font-semibold leading-5">
            Retry
          </ThemedText>
        </Pressable>
      </View>
    );
  }

  const progressRatio = pokemon.length > 0 ? Math.min(1, totalCaught / pokemon.length) : 0;

  return (
    <View
      className="flex-1"
      onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}>
      <View className="gap-2 border-b border-zinc-200 bg-zinc-100/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1 flex-row flex-wrap items-center gap-1.5">
            <View className="rounded-md bg-zinc-200 px-2 py-0.5 dark:bg-zinc-800">
              <ThemedText className="text-xs font-extrabold">{game.initials}</ThemedText>
            </View>
            <View className="flex-row items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 dark:bg-[#3B1115]">
              <MaterialCommunityIcons name={dexMode.icon} size={11} color={theme.accent} />
              <ThemedText themeColor="accentText" className="text-[11px] font-bold leading-4">
                {dexMode.label}
              </ThemedText>
            </View>
            {tracker.isShiny && (
              <View className="flex-row items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 dark:bg-amber-950/60">
                <MaterialCommunityIcons name="shimmer" size={11} color="#D97706" />
                <ThemedText className="text-[11px] font-bold leading-4 text-amber-800 dark:text-amber-300">
                  Shiny
                </ThemedText>
              </View>
            )}
            <ThemedText themeColor="textSecondary" className="text-xs font-medium">
              {game.title} · {boxes.length} boxes
            </ThemedText>
          </View>
          <ThemedText className="text-xs font-bold tabular-nums">
            {totalCaught} / {pokemon.length} caught
          </ThemedText>
        </View>

        <View className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <View
            className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
            style={{ width: `${Math.round(progressRatio * 100)}%` }}
          />
        </View>
      </View>

      {isWideWeb ? (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="p-4"
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}>
          <View className="flex-row flex-wrap">
            {boxes.map((box) => (
              <View
                key={box.boxNumber}
                style={{ width: `${100 / webBoxColumns}%` }}
                className="p-2">
                <BoxCard
                  box={box}
                  boxLayout={boxLayout}
                  caughtSet={caughtSet}
                  onToggleSlot={handleToggleSlot}
                  onToggleAllInBox={handleToggleAllInBox}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <View className="flex-1">
          <View className="flex-row items-center justify-between px-3 py-2.5">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous box"
              disabled={safeBoxIndex <= 0}
              onPress={() => goToBox(safeBoxIndex - 1)}
              className={[
                'size-10 items-center justify-center rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
                safeBoxIndex <= 0 ? 'opacity-40' : 'cursor-pointer active:opacity-80',
              ].join(' ')}>
              <MaterialCommunityIcons name="chevron-left" size={22} color={theme.text} />
            </Pressable>

            <View className="items-center">
              <ThemedText className="text-sm font-bold">
                Box {safeBoxIndex + 1} of {boxes.length}
              </ThemedText>
              <ThemedText themeColor="textSecondary" className="text-xs">
                Swipe left or right to switch boxes
              </ThemedText>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next box"
              disabled={safeBoxIndex >= boxes.length - 1}
              onPress={() => goToBox(safeBoxIndex + 1)}
              className={[
                'size-10 items-center justify-center rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
                safeBoxIndex >= boxes.length - 1 ? 'opacity-40' : 'cursor-pointer active:opacity-80',
              ].join(' ')}>
              <MaterialCommunityIcons name="chevron-right" size={22} color={theme.text} />
            </Pressable>
          </View>

          <FlatList
            ref={listRef}
            className="flex-1"
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            data={boxes}
            keyExtractor={(box) => String(box.boxNumber)}
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            windowSize={3}
            onMomentumScrollEnd={handleMomentumEnd}
            getItemLayout={(_, index) => ({
              length: pageWidth,
              offset: pageWidth * index,
              index,
            })}
            renderItem={({ item: box }: ListRenderItemInfo<PokemonBoxChunk>) => (
              <ScrollView
                style={{ width: pageWidth }}
                showsVerticalScrollIndicator={false}
                contentContainerClassName="px-3 pb-4">
                <BoxCard
                  box={box}
                  boxLayout={boxLayout}
                  caughtSet={caughtSet}
                  onToggleSlot={handleToggleSlot}
                  onToggleAllInBox={handleToggleAllInBox}
                />
              </ScrollView>
            )}
          />

          <View
            className="border-t border-zinc-200 bg-white px-4 pt-2.5 dark:border-zinc-800 dark:bg-zinc-900"
            style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Select box to jump to"
              onPress={() => setBoxPickerOpen(true)}
              className="min-h-11 w-full cursor-pointer flex-row items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 active:bg-red-700 dark:bg-red-700 dark:active:bg-red-800">
              <MaterialCommunityIcons name="view-grid-outline" size={18} color={theme.onHeader} />
              <ThemedText themeColor="onHeader" className="text-sm font-bold">
                Select Box ({safeBoxIndex + 1} / {boxes.length})
              </ThemedText>
            </Pressable>
          </View>

          <BoxPickerModal
            open={boxPickerOpen}
            boxes={boxes}
            activeBoxIndex={safeBoxIndex}
            caughtSet={caughtSet}
            onClose={() => setBoxPickerOpen(false)}
            onSelectBox={(index) => {
              goToBox(index);
              setBoxPickerOpen(false);
            }}
          />
        </View>
      )}
    </View>
  );
}
