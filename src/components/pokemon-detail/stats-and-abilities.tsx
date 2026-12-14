import { View } from 'react-native';

import { DetailSectionCard, TypeChip } from '@/components/pokemon-detail/detail-shared';
import { ThemedText } from '@/components/themed-text';
import type {
  PokemonAbilityDetail,
  PokemonStatEntry,
  PokemonTypeMatchup,
} from '@/types/pokemon';

function getStatBarColorClass(value: number): string {
  if (value >= 110) return 'bg-emerald-500';
  if (value >= 80) return 'bg-sky-500';
  if (value >= 55) return 'bg-amber-500';
  return 'bg-red-500';
}

/** Base stat bars, total stat badge, and EV yield pills. */
export function StatsSection({ stats }: { stats: readonly PokemonStatEntry[] }) {
  const total = stats.reduce((sum, s) => sum + s.baseStat, 0);
  const evYields = stats.filter((s) => s.effort > 0);

  return (
    <DetailSectionCard
      title="Base Stats"
      right={
        <View className="rounded-full bg-red-50 px-2.5 py-0.5 dark:bg-[#3B1115]">
          <ThemedText themeColor="accentText" className="text-xs font-bold tabular-nums">
            Total {total}
          </ThemedText>
        </View>
      }>
      <View className="gap-2">
        {stats.map((stat) => {
          const widthPct = Math.min(100, Math.round((stat.baseStat / 255) * 100));
          return (
            <View key={stat.key} className="flex-row items-center gap-2.5">
              <ThemedText
                themeColor="textSecondary"
                className="w-16 text-xs font-semibold">
                {stat.label}
              </ThemedText>
              <ThemedText className="w-9 text-right text-xs font-bold tabular-nums">
                {stat.baseStat}
              </ThemedText>
              <View className="h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <View
                  className={['h-full rounded-full', getStatBarColorClass(stat.baseStat)].join(' ')}
                  style={{ width: `${widthPct}%` }}
                />
              </View>
            </View>
          );
        })}
      </View>

      {evYields.length > 0 && (
        <View className="flex-row flex-wrap items-center gap-1.5 border-t border-zinc-200 pt-2.5 dark:border-zinc-800">
          <ThemedText themeColor="textSecondary" className="text-xs font-medium">
            EV Yield:
          </ThemedText>
          {evYields.map((stat) => (
            <View
              key={stat.key}
              className="rounded-md bg-zinc-100 px-2 py-0.5 dark:bg-zinc-800">
              <ThemedText className="text-xs font-semibold">
                +{stat.effort} {stat.label}
              </ThemedText>
            </View>
          ))}
        </View>
      )}
    </DetailSectionCard>
  );
}

function formatMultiplier(m: number): string {
  if (m === 0.25) return '¼×';
  if (m === 0.5) return '½×';
  return `${m}×`;
}

function MatchupGroup({
  label,
  items,
}: {
  label: string;
  items: readonly PokemonTypeMatchup[];
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <View className="gap-1.5">
      <ThemedText themeColor="textSecondary" className="text-xs font-semibold">
        {label}
      </ThemedText>
      <View className="flex-row flex-wrap gap-1.5">
        {items.map((item) => (
          <TypeChip
            key={item.typeName}
            typeName={item.typeName}
            suffix={formatMultiplier(item.multiplier)}
          />
        ))}
      </View>
    </View>
  );
}

/** Defensive type weaknesses, resistances, and immunities section. */
export function TypeMatchupSection({
  weaknesses,
  resistances,
  immunities,
}: {
  weaknesses: readonly PokemonTypeMatchup[];
  resistances: readonly PokemonTypeMatchup[];
  immunities: readonly PokemonTypeMatchup[];
}) {
  return (
    <DetailSectionCard title="Type Defenses">
      <View className="gap-3">
        <MatchupGroup label="Weak to" items={weaknesses} />
        <MatchupGroup label="Resistant to" items={resistances} />
        <MatchupGroup label="Immune to" items={immunities} />
      </View>
    </DetailSectionCard>
  );
}

/** Standard, Hidden, and historical generation abilities section. */
export function AbilitiesSection({
  abilities,
  pastAbilitiesSummary,
}: {
  abilities: readonly PokemonAbilityDetail[];
  pastAbilitiesSummary: readonly string[];
}) {
  return (
    <DetailSectionCard title="Abilities">
      <View className="gap-2.5">
        {abilities.map((ability) => (
          <View
            key={`${ability.name}-${ability.slot}`}
            className="gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <View className="flex-row items-center gap-2">
              <ThemedText className="text-sm font-bold">{ability.label}</ThemedText>
              {ability.isHidden && (
                <View className="rounded-full bg-red-50 px-2 py-0.5 dark:bg-[#3B1115]">
                  <ThemedText themeColor="accentText" className="text-[10px] font-bold">
                    Hidden
                  </ThemedText>
                </View>
              )}
            </View>
            {ability.effect.length > 0 && (
              <ThemedText themeColor="textSecondary" className="text-xs leading-4">
                {ability.effect}
              </ThemedText>
            )}
          </View>
        ))}

        {pastAbilitiesSummary.length > 0 && (
          <ThemedText themeColor="textSecondary" className="text-xs">
            Past abilities: {pastAbilitiesSummary.join(' · ')}
          </ThemedText>
        )}
      </View>
    </DetailSectionCard>
  );
}
