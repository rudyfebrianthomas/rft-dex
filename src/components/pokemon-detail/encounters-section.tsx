import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DetailSectionCard, OptionSelector } from '@/components/pokemon-detail/detail-shared';
import { ThemedText } from '@/components/themed-text';
import { compareGamesNewestFirst } from '@/lib/pokeapi';
import type { SelectorOption } from '@/types/app';
import type { PokemonEncounterLocation } from '@/types/pokemon';

const ALL_ENCOUNTER_GAMES = '__all__';

/** Filterable wild encounter locations grouped newest-game-first. */
export function EncountersSection({
  encounters,
}: {
  encounters: readonly PokemonEncounterLocation[];
}) {
  const [selectedGame, setSelectedGame] = useState<string>('');
  const [expanded, setExpanded] = useState(false);

  const gameNames = useMemo(() => {
    const seen = new Set<string>();
    for (const item of encounters) {
      for (const version of item.versions) {
        seen.add(version);
      }
    }
    return Array.from(seen).sort(compareGamesNewestFirst);
  }, [encounters]);

  const activeGame =
    selectedGame === ALL_ENCOUNTER_GAMES || gameNames.includes(selectedGame)
      ? selectedGame
      : (gameNames[0] ?? ALL_ENCOUNTER_GAMES);

  const filteredEncounters = useMemo(() => {
    if (activeGame === ALL_ENCOUNTER_GAMES) {
      return encounters;
    }
    return encounters.filter((item) => item.versions.includes(activeGame));
  }, [activeGame, encounters]);

  const gameOptions = useMemo<SelectorOption[]>(
    () => [
      { value: ALL_ENCOUNTER_GAMES, label: 'All Games' },
      ...gameNames.map((name) => ({ value: name, label: name })),
    ],
    [gameNames]
  );

  if (encounters.length === 0) {
    return (
      <DetailSectionCard title="Wild Encounters">
        <ThemedText themeColor="textSecondary" className="text-xs">
          Not found in the wild (evolution, starter, gift, or special event).
        </ThemedText>
      </DetailSectionCard>
    );
  }

  const visible = expanded ? filteredEncounters : filteredEncounters.slice(0, 8);

  return (
    <DetailSectionCard
      title={`Wild Encounters (${filteredEncounters.length})`}
      right={
        filteredEncounters.length > 8 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setExpanded((prev) => !prev)}
            className="cursor-pointer rounded-lg px-2 py-1 active:opacity-75">
            <ThemedText themeColor="accentText" className="text-xs font-bold">
              {expanded ? 'Show less' : `Show all (${filteredEncounters.length})`}
            </ThemedText>
          </Pressable>
        ) : undefined
      }>
      <View className="flex-row items-center gap-2">
        <ThemedText themeColor="textSecondary" className="text-xs font-semibold">
          Game:
        </ThemedText>
        <OptionSelector
          title="Select Encounter Game"
          options={gameOptions}
          selectedValue={activeGame}
          onSelect={(value) => {
            setSelectedGame(value);
            setExpanded(false);
          }}
        />
      </View>

      <View className="gap-2">
        {visible.map((item) => (
          <View
            key={item.areaLabel}
            className="gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950/60">
            <ThemedText className="text-xs font-semibold leading-4">
              {item.areaLabel}
            </ThemedText>
            {activeGame === ALL_ENCOUNTER_GAMES && (
              <ThemedText themeColor="textSecondary" className="text-[11px] leading-4">
                {item.versions.join(', ')}
              </ThemedText>
            )}
          </View>
        ))}
      </View>
    </DetailSectionCard>
  );
}
