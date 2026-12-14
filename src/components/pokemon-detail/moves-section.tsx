import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DetailSectionCard, OptionSelector } from '@/components/pokemon-detail/detail-shared';
import { ThemedText } from '@/components/themed-text';
import { compareGamesNewestFirst, formatGameLabel, formatPokemonName } from '@/lib/pokeapi';
import type { SelectorOption } from '@/types/app';
import type { PokemonMoveDetail } from '@/types/pokemon';

const MOVE_METHOD_ORDER: Record<string, number> = {
  'level-up': 0,
  machine: 1,
  egg: 2,
  tutor: 3,
};

/** Filterable learnset section with Game Version and Learn Method dropdowns. */
export function MovesSection({ moves }: { moves: readonly PokemonMoveDetail[] }) {
  const versionGroups = useMemo(() => {
    const seen = new Set<string>();
    for (const m of moves) {
      seen.add(m.versionGroup);
    }
    return Array.from(seen).sort(compareGamesNewestFirst);
  }, [moves]);

  const [selectedVg, setSelectedVg] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<string>('level-up');
  const [showAllMoves, setShowAllMoves] = useState(false);

  const activeVg = versionGroups.includes(selectedVg)
    ? selectedVg
    : (versionGroups[0] ?? '');

  const vgMoves = useMemo(
    () => moves.filter((m) => m.versionGroup === activeVg),
    [activeVg, moves]
  );

  const methods = useMemo(() => {
    const seen = new Set<string>();
    for (const m of vgMoves) seen.add(m.learnMethod);
    return Array.from(seen).sort((a, b) => {
      const rankA = MOVE_METHOD_ORDER[a] ?? Number.MAX_SAFE_INTEGER;
      const rankB = MOVE_METHOD_ORDER[b] ?? Number.MAX_SAFE_INTEGER;
      return rankA !== rankB ? rankA - rankB : a.localeCompare(b);
    });
  }, [vgMoves]);

  const activeMethod = methods.includes(selectedMethod)
    ? selectedMethod
    : (methods[0] ?? 'level-up');

  const filteredMoves = useMemo(() => {
    return vgMoves
      .filter((m) => m.learnMethod === activeMethod)
      .sort((a, b) =>
        activeMethod === 'level-up'
          ? a.levelLearnedAt - b.levelLearnedAt || a.label.localeCompare(b.label)
          : a.label.localeCompare(b.label)
      );
  }, [activeMethod, vgMoves]);

  const versionOptions = useMemo<SelectorOption[]>(
    () => versionGroups.map((vg) => ({ value: vg, label: formatGameLabel(vg) })),
    [versionGroups]
  );

  const methodOptions = useMemo<SelectorOption[]>(
    () => methods.map((method) => ({ value: method, label: formatPokemonName(method) })),
    [methods]
  );

  if (moves.length === 0) {
    return null;
  }

  const visibleMoves = showAllMoves ? filteredMoves : filteredMoves.slice(0, 20);

  return (
    <DetailSectionCard
      title={`Moves (${filteredMoves.length})`}
      right={
        filteredMoves.length > 20 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowAllMoves((prev) => !prev)}
            className="cursor-pointer rounded-lg px-2 py-1 active:opacity-75">
            <ThemedText themeColor="accentText" className="text-xs font-bold">
              {showAllMoves ? 'Show less' : `Show all (${filteredMoves.length})`}
            </ThemedText>
          </Pressable>
        ) : undefined
      }>
      <View className="flex-row flex-wrap items-center gap-3">
        <View className="flex-row items-center gap-1.5">
          <ThemedText themeColor="textSecondary" className="text-xs font-semibold">
            Game:
          </ThemedText>
          <OptionSelector
            title="Select Move Game Version"
            options={versionOptions}
            selectedValue={activeVg}
            onSelect={(vg) => {
              setSelectedVg(vg);
              setShowAllMoves(false);
            }}
          />
        </View>

        <View className="flex-row items-center gap-1.5">
          <ThemedText themeColor="textSecondary" className="text-xs font-semibold">
            Method:
          </ThemedText>
          <OptionSelector
            title="Select Learn Method"
            options={methodOptions}
            selectedValue={activeMethod}
            onSelect={(method) => {
              setSelectedMethod(method);
              setShowAllMoves(false);
            }}
          />
        </View>
      </View>

      <View className="flex-row flex-wrap -m-1">
        {visibleMoves.map((move) => (
          <View
            key={`${move.name}-${move.learnMethod}-${move.levelLearnedAt}`}
            className="w-1/2 p-1 sm:w-1/3">
            <View className="flex-row items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950/60">
              <ThemedText numberOfLines={1} className="flex-1 text-xs font-semibold">
                {move.label}
              </ThemedText>
              {activeMethod === 'level-up' && (
                <ThemedText
                  themeColor="accentText"
                  className="text-[11px] font-bold tabular-nums">
                  {move.levelLearnedAt > 0 ? `Lv.${move.levelLearnedAt}` : 'Evo'}
                </ThemedText>
              )}
            </View>
          </View>
        ))}
      </View>
    </DetailSectionCard>
  );
}
