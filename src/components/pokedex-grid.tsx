import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { cssInterop } from 'nativewind';
import { memo, useCallback, useMemo } from 'react';
import {
  FlatList,
  type ListRenderItemInfo,
  Platform,
  Pressable,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PokeballLoader } from '@/components/pokeball-loader';
import { PokemonTypeIcons } from '@/components/pokemon-type-icons';
import { SectionDivider } from '@/components/section-divider';
import { ThemedText } from '@/components/themed-text';
import { GENERATION_RANGES, NATIONAL_DEX_GAME } from '@/constants/games';
import { useIsClient } from '@/hooks/use-is-client';
import { usePokedex } from '@/hooks/use-pokedex';
import type { PokemonEntry, PokemonGame } from '@/types/pokemon';

const MOBILE_COLUMNS = 5;
const WEB_COLUMNS = 15;
const WEB_WIDE_BREAKPOINT = 768;
const SpriteImage = cssInterop(Image, { className: 'style' });

type GridRowItem =
  | { type: 'header'; key: string; label: string; isFirst: boolean }
  | { type: 'row'; key: string; items: PokemonEntry[] };

function pushChunkedRows(
  target: GridRowItem[],
  prefix: string,
  entries: PokemonEntry[],
  columns: number
) {
  for (let i = 0; i < entries.length; i += columns) {
    target.push({
      type: 'row',
      key: `${prefix}-row-${i}`,
      items: entries.slice(i, i + columns),
    });
  }
}

const PokemonTile = memo(function PokemonTile({
  item,
  columns,
  onPress,
}: {
  item: PokemonEntry;
  columns: number;
  onPress: (speciesId: number) => void;
}) {
  const typeLabel = item.types.length > 0 ? `, ${item.types.join(' ')}` : '';

  return (
    <View style={{ width: `${100 / columns}%` }} className="min-w-0 p-0.5 sm:p-1">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.dexNumber} ${item.name}${typeLabel}`}
        onPress={() => onPress(item.speciesId)}
        className="w-full min-w-0 cursor-pointer items-center justify-start overflow-hidden rounded-xl border border-zinc-300 bg-white/90 px-1 py-1.5 shadow-sm active:opacity-80 dark:border-zinc-700/80 dark:bg-zinc-900/85 sm:px-1.5 sm:py-2">
        <SpriteImage
          source={{ uri: item.spriteUrl }}
          contentFit="contain"
          recyclingKey={String(item.speciesId)}
          accessible={false}
          className={
            columns === WEB_COLUMNS
              ? 'size-12 max-w-full xl:size-14 2xl:size-16'
              : 'size-14 max-w-full sm:size-16'
          }
        />
        <View className="w-full min-w-0 items-center">
          <ThemedText
            numberOfLines={1}
            ellipsizeMode="tail"
            themeColor="textSecondary"
            className="w-full text-center text-[10px] font-medium leading-3 tabular-nums sm:text-xs sm:leading-4">
            {item.dexNumber}
          </ThemedText>
          <View className="h-6 w-full justify-center sm:h-7">
            <ThemedText
              numberOfLines={2}
              ellipsizeMode="tail"
              className="w-full text-center text-[10px] font-semibold leading-[12px] sm:text-[11px] sm:leading-[14px]">
              {item.name}
            </ThemedText>
          </View>
          <PokemonTypeIcons types={item.types} />
        </View>
      </Pressable>
    </View>
  );
});

export type PokedexGridProps = {
  game: PokemonGame;
  searchQuery?: string;
};

/** Virtualized responsive Pokedex grid (5 columns on mobile, 10 on wide web). */
export function PokedexGrid({ game, searchQuery = '' }: PokedexGridProps) {
  const router = useRouter();
  const { pokemon, loading, error, reload } = usePokedex(game);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isClient = useIsClient();
  const columns =
    Platform.OS === 'web' && isClient && width >= WEB_WIDE_BREAKPOINT
      ? WEB_COLUMNS
      : MOBILE_COLUMNS;

  const filteredPokemon = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return pokemon;
    }
    const normalized = query.startsWith('#') ? query.slice(1) : query;
    return pokemon.filter(
      (entry) =>
        entry.name.toLowerCase().includes(query) ||
        entry.dexNumber.toLowerCase().includes(query) ||
        String(entry.speciesId).includes(normalized)
    );
  }, [pokemon, searchQuery]);

  const rows = useMemo<GridRowItem[]>(() => {
    if (filteredPokemon.length === 0) {
      return [];
    }

    const result: GridRowItem[] = [];
    if (game.id !== NATIONAL_DEX_GAME.id) {
      pushChunkedRows(result, game.id, filteredPokemon, columns);
      return result;
    }

    const buckets = GENERATION_RANGES.map(() => [] as PokemonEntry[]);
    const beyondGen9: PokemonEntry[] = [];

    for (const entry of filteredPokemon) {
      if (entry.speciesId > 1025) {
        beyondGen9.push(entry);
        continue;
      }
      const rangeIndex = GENERATION_RANGES.findIndex(
        (range) => entry.speciesId >= range.minId && entry.speciesId <= range.maxId
      );
      if (rangeIndex >= 0) {
        buckets[rangeIndex].push(entry);
      }
    }

    let isFirst = true;
    for (let i = 0; i < GENERATION_RANGES.length; i++) {
      const genEntries = buckets[i];
      if (genEntries.length === 0) {
        continue;
      }
      const range = GENERATION_RANGES[i];
      result.push({
        type: 'header',
        key: `header-${range.id}`,
        label: range.label,
        isFirst,
      });
      isFirst = false;
      pushChunkedRows(result, range.id, genEntries, columns);
    }

    if (beyondGen9.length > 0) {
      result.push({
        type: 'header',
        key: 'header-other',
        label: 'Other',
        isFirst,
      });
      pushChunkedRows(result, 'other', beyondGen9, columns);
    }

    return result;
  }, [columns, filteredPokemon, game.id]);

  const handleSelectPokemon = useCallback(
    (speciesId: number) => {
      router.push({ pathname: '/pokemon/[id]', params: { id: String(speciesId) } });
    },
    [router]
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<GridRowItem>) => {
      if (item.type === 'header') {
        return (
          <SectionDivider
            label={item.label}
            className={item.isFirst ? 'gap-3 px-2 pb-2.5 pt-3' : 'gap-3 px-2 pb-2.5 pt-9'}
            labelClassName="text-sm font-semibold"
          />
        );
      }
      return (
        <View className="flex-row">
          {item.items.map((entry) => (
            <PokemonTile
              key={`${entry.speciesId}-${entry.dexNumber}`}
              item={entry}
              columns={columns}
              onPress={handleSelectPokemon}
            />
          ))}
        </View>
      );
    },
    [columns, handleSelectPokemon]
  );

  const keyExtractor = useCallback((item: GridRowItem) => item.key, []);

  if (loading && pokemon.length === 0) {
    return <PokeballLoader label={`Loading ${game.title}...`} />;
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
          accessibilityLabel="Retry loading Pokedex"
          onPress={reload}
          className="mt-1 min-h-11 min-w-[112px] cursor-pointer items-center justify-center rounded-xl bg-red-600 px-6 py-2 active:bg-red-700 active:opacity-90 dark:bg-red-700 dark:active:bg-red-800">
          <ThemedText themeColor="onHeader" className="text-[15px] font-semibold leading-5">
            Retry
          </ThemedText>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={rows}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
      initialNumToRender={10}
      maxToRenderPerBatch={8}
      windowSize={5}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="px-1.5 pt-2 sm:px-3"
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) }}
      ListEmptyComponent={
        <View className="items-center justify-center px-6 py-16">
          <ThemedText type="small" themeColor="textSecondary">
            No Pokemon match &ldquo;{searchQuery.trim()}&rdquo;.
          </ThemedText>
        </View>
      }
    />
  );
}
