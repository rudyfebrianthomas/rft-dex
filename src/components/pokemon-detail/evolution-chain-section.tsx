import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';
import { Pressable, ScrollView, View } from 'react-native';

import { DetailSectionCard } from '@/components/pokemon-detail/detail-shared';
import { ThemedText } from '@/components/themed-text';
import type { PokemonEvolutionNode } from '@/types/pokemon';

const SpriteImage = cssInterop(Image, { className: 'style' });

function EvolutionStage({
  node,
  currentSpeciesId,
  onSelectSpecies,
}: {
  node: PokemonEvolutionNode;
  currentSpeciesId: number;
  onSelectSpecies: (speciesId: number) => void;
}) {
  const isCurrent = node.speciesId === currentSpeciesId;

  return (
    <View className="flex-row items-center gap-2">
      {node.triggerLabel.length > 0 && (
        <View className="items-center gap-0.5 px-1">
          <MaterialCommunityIcons name="arrow-right" size={16} color="#9CA3AF" />
          <ThemedText
            themeColor="textSecondary"
            className="max-w-[84px] text-center text-[10px] font-medium leading-3">
            {node.triggerLabel}
          </ThemedText>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${node.dexNumber} ${node.name}`}
        disabled={isCurrent}
        onPress={() => onSelectSpecies(node.speciesId)}
        className={[
          'w-[88px] items-center rounded-xl border p-2',
          isCurrent
            ? 'border-red-600 bg-red-50 dark:border-red-500 dark:bg-[#3B1115]'
            : 'cursor-pointer border-zinc-200 bg-zinc-50 active:opacity-80 dark:border-zinc-800 dark:bg-zinc-950/60',
        ].join(' ')}>
        <SpriteImage
          source={{ uri: node.spriteUrl }}
          contentFit="contain"
          className="size-12"
          accessible={false}
        />
        <ThemedText themeColor="textSecondary" className="text-[10px] tabular-nums">
          {node.dexNumber}
        </ThemedText>
        <ThemedText
          numberOfLines={1}
          themeColor={isCurrent ? 'accentText' : undefined}
          className="w-full text-center text-xs font-bold">
          {node.name}
        </ThemedText>
      </Pressable>

      {node.evolvesTo.length > 0 && (
        <View className="gap-2">
          {node.evolvesTo.map((child) => (
            <EvolutionStage
              key={`${child.speciesId}-${child.triggerLabel}`}
              node={child}
              currentSpeciesId={currentSpeciesId}
              onSelectSpecies={onSelectSpecies}
            />
          ))}
        </View>
      )}
    </View>
  );
}

/** Interactive horizontal evolution chain showing triggers and clickable species stages. */
export function EvolutionChainSection({
  chain,
  currentSpeciesId,
  onSelectSpecies,
}: {
  chain: PokemonEvolutionNode;
  currentSpeciesId: number;
  onSelectSpecies: (speciesId: number) => void;
}) {
  return (
    <DetailSectionCard title="Evolution Chain">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="py-1 pr-2">
          <EvolutionStage
            node={chain}
            currentSpeciesId={currentSpeciesId}
            onSelectSpecies={onSelectSpecies}
          />
        </View>
      </ScrollView>
    </DetailSectionCard>
  );
}
