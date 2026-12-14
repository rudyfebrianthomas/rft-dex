import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useAudioPlayer } from 'expo-audio';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { cssInterop } from 'nativewind';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FloatingTypesBackground } from '@/components/floating-types-background';
import { PokeballLoader } from '@/components/pokeball-loader';
import {
  AbilitiesSection,
  DetailSectionCard,
  EncountersSection,
  EvolutionChainSection,
  FormsGallerySection,
  InfoStatGrid,
  MovesSection,
  OptionSelector,
  type SelectorOption,
  StatsSection,
  TypeChip,
  TypeMatchupSection,
} from '@/components/pokemon-detail-sections';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { POKEMON_TYPE_CONFIG } from '@/constants/pokemon-types';
import { usePokemonDetail } from '@/hooks/use-pokemon-detail';
import { useTheme } from '@/hooks/use-theme';
import type { PokemonSpriteSet } from '@/types/pokemon';

const MAX_NATIONAL_SPECIES_ID = 1025;
const HeroSpriteImage = cssInterop(Image, { className: 'style' });

type SpriteStyleId = 'artwork' | 'home' | 'sprite' | 'showdown';

const SPRITE_STYLE_OPTIONS: readonly { id: SpriteStyleId; label: string }[] = [
  { id: 'artwork', label: 'Artwork' },
  { id: 'home', label: 'HOME' },
  { id: 'sprite', label: 'Sprite' },
  { id: 'showdown', label: 'Animated' },
];

function resolveSpriteUrl(
  sprites: PokemonSpriteSet,
  style: SpriteStyleId,
  shiny: boolean,
  female: boolean
): string | null {
  if (style === 'artwork') {
    return (shiny ? sprites.artworkShiny : null) ?? sprites.artworkDefault;
  }
  if (style === 'home') {
    if (female && shiny) {
      return sprites.homeShinyFemale ?? sprites.homeFemale ?? sprites.homeShiny ?? sprites.homeDefault;
    }
    if (female) return sprites.homeFemale ?? sprites.homeDefault;
    if (shiny) return sprites.homeShiny ?? sprites.homeDefault;
    return sprites.homeDefault;
  }
  if (style === 'showdown') {
    if (female && shiny) {
      return (
        sprites.showdownShinyFemale ??
        sprites.showdownFemale ??
        sprites.showdownShiny ??
        sprites.showdownDefault
      );
    }
    if (female) return sprites.showdownFemale ?? sprites.showdownDefault;
    if (shiny) return sprites.showdownShiny ?? sprites.showdownDefault;
    return sprites.showdownDefault;
  }
  if (female && shiny) {
    return (
      sprites.shinyFemaleSprite ??
      sprites.femaleSprite ??
      sprites.shinySprite ??
      sprites.defaultSprite
    );
  }
  if (female) return sprites.femaleSprite ?? sprites.defaultSprite;
  if (shiny) return sprites.shinySprite ?? sprites.defaultSprite;
  return sprites.defaultSprite;
}

function formatGenderRatio(genderRate: number): string {
  if (genderRate < 0) return 'Genderless';
  const femalePct = Math.round((genderRate / 8) * 1000) / 10;
  const malePct = Math.round((100 - femalePct) * 10) / 10;
  if (femalePct === 0) return '100% Male';
  if (malePct === 0) return '100% Female';
  return `${malePct}% ♂ · ${femalePct}% ♀`;
}

export default function PokemonDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const speciesId = Number(rawId);

  const [spriteStyle, setSpriteStyle] = useState<SpriteStyleId>('artwork');
  const [isShiny, setIsShiny] = useState(false);
  const [isFemale, setIsFemale] = useState(false);
  const [selectedFlavorVersion, setSelectedFlavorVersion] = useState<string>('');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const { detail, loading, error, reload } = usePokemonDetail(speciesId);
  const activeSprites = detail?.sprites;

  const availableStyles = useMemo(() => {
    if (!activeSprites) return [];
    const s = activeSprites;
    return SPRITE_STYLE_OPTIONS.filter((opt) => {
      if (opt.id === 'artwork') return Boolean(s.artworkDefault);
      if (opt.id === 'home') return Boolean(s.homeDefault);
      if (opt.id === 'showdown') return Boolean(s.showdownDefault);
      return Boolean(s.defaultSprite);
    });
  }, [activeSprites]);

  const activeStyle = availableStyles.some((opt) => opt.id === spriteStyle)
    ? spriteStyle
    : (availableStyles[0]?.id ?? 'sprite');

  const hasFemaleOption = Boolean(
    activeSprites &&
      (activeSprites.femaleSprite ||
        activeSprites.homeFemale ||
        activeSprites.showdownFemale)
  );

  const heroImageUrl = activeSprites
    ? resolveSpriteUrl(activeSprites, activeStyle, isShiny, isFemale) ??
      activeSprites.artworkDefault ??
      activeSprites.defaultSprite
    : null;

  const primaryTypeColor = detail?.types[0]
    ? POKEMON_TYPE_CONFIG[detail.types[0]].color
    : theme.accent;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  };

  const navigateSpecies = (nextId: number) => {
    setIsShiny(false);
    setIsFemale(false);
    setSelectedFlavorVersion('');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    router.setParams({ id: String(nextId) });
  };

  const cryUrl = detail ? (detail.cries.latest ?? detail.cries.legacy) : null;
  const cryPlayer = useAudioPlayer(cryUrl);

  const playCry = async () => {
    if (!cryUrl) {
      return;
    }
    try {
      await cryPlayer.seekTo(0);
      cryPlayer.play();
    } catch {
      // Ignore audio playback errors in restricted or unsupported contexts.
    }
  };

  const safeFlavor =
    detail && detail.flavorEntries.length > 0
      ? (detail.flavorEntries.find((f) => f.version === selectedFlavorVersion) ??
        detail.flavorEntries[0])
      : null;

  const flavorOptions: SelectorOption[] = detail
    ? detail.flavorEntries.map((f) => ({ value: f.version, label: f.versionLabel }))
    : [];

  const spriteStyleOptions: SelectorOption[] = availableStyles.map((opt) => ({
    value: opt.id,
    label: opt.label,
  }));

  const trainingInfoItems = detail
    ? [
        { label: 'Height', value: `${detail.heightMeters.toFixed(1)} m` },
        { label: 'Weight', value: `${detail.weightKg.toFixed(1)} kg` },
        { label: 'Catch Rate', value: `${detail.captureRate} / 255` },
        {
          label: 'Base Exp',
          value: detail.baseExperience !== null ? String(detail.baseExperience) : '—',
        },
        {
          label: 'Base Happiness',
          value: detail.baseHappiness !== null ? String(detail.baseHappiness) : '—',
        },
        { label: 'Growth Rate', value: detail.growthRate },
        { label: 'Gender Ratio', value: formatGenderRatio(detail.genderRate) },
        {
          label: 'Egg Groups',
          value: detail.eggGroups.length > 0 ? detail.eggGroups.join(', ') : '—',
        },
        {
          label: 'Egg Cycles',
          value:
            detail.hatchCounter !== null
              ? `${detail.hatchCounter} (${255 * (detail.hatchCounter + 1)} steps)`
              : '—',
        },
        { label: 'Color', value: detail.color },
        { label: 'Shape', value: detail.shape },
        { label: 'Habitat', value: detail.habitat },
      ]
    : [];

  return (
    <ThemedView className="relative flex-1 overflow-hidden">
      <FloatingTypesBackground />
      <StatusBar style="light" />

      <View
        className="w-full items-center border-b border-red-700 bg-red-600 shadow-sm dark:border-red-900 dark:bg-red-700"
        style={{ paddingTop: insets.top }}>
        <View className="w-full max-w-[960px] flex-row items-center justify-between gap-2 px-3 py-2.5 web:max-w-none">
          <View className="flex-1 items-start">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Pokedex"
              hitSlop={6}
              onPress={handleBack}
              className="h-10 min-w-10 cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/15 active:bg-red-700 dark:active:bg-red-800">
              <MaterialCommunityIcons name="arrow-left" size={21} color={theme.onHeader} />
            </Pressable>
          </View>

          <View className="max-w-[56%] items-center px-1">
            <ThemedText
              numberOfLines={1}
              accessibilityRole="header"
              themeColor="onHeader"
              className="text-center text-lg font-extrabold leading-5">
              {detail ? `${detail.dexNumber} ${detail.name}` : `#${rawId ?? ''}`}
            </ThemedText>
            {detail && (
              <ThemedText
                numberOfLines={1}
                themeColor="onHeader"
                className="mt-0.5 text-center text-[11px] font-medium leading-3 opacity-85">
                {detail.genus}
              </ThemedText>
            )}
          </View>

          <View className="flex-1 flex-row items-center justify-end gap-1.5">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous Pokemon"
              disabled={!Number.isFinite(speciesId) || speciesId <= 1}
              onPress={() => navigateSpecies(speciesId - 1)}
              className={[
                'size-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 active:bg-red-700 dark:active:bg-red-800',
                !Number.isFinite(speciesId) || speciesId <= 1 ? 'opacity-40' : 'cursor-pointer',
              ].join(' ')}>
              <MaterialCommunityIcons name="chevron-left" size={21} color={theme.onHeader} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next Pokemon"
              disabled={!Number.isFinite(speciesId) || speciesId >= MAX_NATIONAL_SPECIES_ID}
              onPress={() => navigateSpecies(speciesId + 1)}
              className={[
                'size-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 active:bg-red-700 dark:active:bg-red-800',
                !Number.isFinite(speciesId) || speciesId >= MAX_NATIONAL_SPECIES_ID
                  ? 'opacity-40'
                  : 'cursor-pointer',
              ].join(' ')}>
              <MaterialCommunityIcons name="chevron-right" size={21} color={theme.onHeader} />
            </Pressable>
          </View>
        </View>
      </View>

      {loading && !detail ? (
        <PokeballLoader label="Loading Pokemon details..." />
      ) : error && !detail ? (
        <View
          className="flex-1 items-center justify-center gap-2 px-6"
          accessibilityRole="alert">
          <ThemedText type="smallBold">Could not load Pokemon</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" className="text-center">
            {error}
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            onPress={reload}
            className="mt-1 min-h-11 min-w-[112px] cursor-pointer items-center justify-center rounded-xl bg-red-600 px-6 py-2 active:bg-red-700 dark:bg-red-700">
            <ThemedText themeColor="onHeader" className="text-[15px] font-semibold">
              Retry
            </ThemedText>
          </Pressable>
        </View>
      ) : detail ? (
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="mx-auto w-full max-w-[960px] gap-4 p-4"
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 28) }}>
          <View className="gap-4 rounded-3xl border border-zinc-300 bg-white/95 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/95 sm:p-5">
            <View className="items-center gap-3">
              <View
                style={{ backgroundColor: `${primaryTypeColor}22` }}
                className="size-52 items-center justify-center rounded-full sm:size-60">
                {heroImageUrl && (
                  <HeroSpriteImage
                    source={{ uri: heroImageUrl }}
                    contentFit="contain"
                    className="size-44 sm:size-52"
                    accessibilityLabel={detail.name}
                  />
                )}
              </View>

              <View className="flex-row flex-wrap items-center justify-center gap-2">
                <OptionSelector
                  title="Select Sprite Style"
                  options={spriteStyleOptions}
                  selectedValue={activeStyle}
                  onSelect={(value) => setSpriteStyle(value as SpriteStyleId)}
                />

                <Pressable
                  accessibilityRole="button"
                  onPress={() => setIsShiny((prev) => !prev)}
                  className={[
                    'cursor-pointer flex-row items-center gap-1 rounded-lg border px-2.5 py-1',
                    isShiny
                      ? 'border-amber-500 bg-amber-100 dark:border-amber-400 dark:bg-amber-950/60'
                      : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900',
                  ].join(' ')}>
                  <MaterialCommunityIcons
                    name="shimmer"
                    size={13}
                    color={isShiny ? '#D97706' : theme.textSecondary}
                  />
                  <ThemedText
                    className={[
                      'text-xs font-bold',
                      isShiny ? 'text-amber-700 dark:text-amber-300' : 'text-zinc-500 dark:text-zinc-400',
                    ].join(' ')}>
                    Shiny
                  </ThemedText>
                </Pressable>

                {hasFemaleOption && activeStyle !== 'artwork' && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setIsFemale((prev) => !prev)}
                    className={[
                      'cursor-pointer flex-row items-center gap-1 rounded-lg border px-2.5 py-1',
                      isFemale
                        ? 'border-pink-500 bg-pink-100 dark:border-pink-400 dark:bg-pink-950/60'
                        : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900',
                    ].join(' ')}>
                    <MaterialCommunityIcons
                      name="gender-female"
                      size={13}
                      color={isFemale ? '#DB2777' : theme.textSecondary}
                    />
                    <ThemedText
                      className={[
                        'text-xs font-bold',
                        isFemale ? 'text-pink-700 dark:text-pink-300' : 'text-zinc-500 dark:text-zinc-400',
                      ].join(' ')}>
                      Female
                    </ThemedText>
                  </Pressable>
                )}

                {(detail.cries.latest || detail.cries.legacy) && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Play Pokemon cry"
                    onPress={() => void playCry()}
                    className="cursor-pointer flex-row items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 active:opacity-75 dark:border-zinc-700 dark:bg-zinc-900">
                    <MaterialCommunityIcons name="volume-high" size={13} color={theme.textSecondary} />
                    <ThemedText themeColor="textSecondary" className="text-xs font-bold">
                      Cry
                    </ThemedText>
                  </Pressable>
                )}
              </View>
            </View>

            <View className="items-center gap-1.5">
              <ThemedText themeColor="textSecondary" className="text-xs font-semibold">
                {detail.dexNumber} · {detail.genus} · {detail.generationLabel}
              </ThemedText>
              <ThemedText className="text-center text-2xl font-extrabold">{detail.name}</ThemedText>

              <View className="flex-row flex-wrap items-center justify-center gap-1.5">
                {detail.types.map((typeName) => (
                  <TypeChip key={typeName} typeName={typeName} />
                ))}
                {detail.isBaby && (
                  <View className="rounded-full bg-pink-100 px-2.5 py-1 dark:bg-pink-950/60">
                    <ThemedText className="text-xs font-bold text-pink-700 dark:text-pink-300">
                      Baby
                    </ThemedText>
                  </View>
                )}
                {detail.isLegendary && (
                  <View className="rounded-full bg-amber-100 px-2.5 py-1 dark:bg-amber-950/60">
                    <ThemedText className="text-xs font-bold text-amber-700 dark:text-amber-300">
                      Legendary
                    </ThemedText>
                  </View>
                )}
                {detail.isMythical && (
                  <View className="rounded-full bg-purple-100 px-2.5 py-1 dark:bg-purple-950/60">
                    <ThemedText className="text-xs font-bold text-purple-700 dark:text-purple-300">
                      Mythical
                    </ThemedText>
                  </View>
                )}
              </View>
            </View>

            {safeFlavor && (
              <View className="gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                <View className="flex-row items-center justify-between gap-2">
                  <ThemedText themeColor="textSecondary" className="text-[11px] font-bold uppercase">
                    Pokedex Entry
                  </ThemedText>
                  <OptionSelector
                    title="Select Game Version"
                    options={flavorOptions}
                    selectedValue={safeFlavor.version}
                    onSelect={setSelectedFlavorVersion}
                  />
                </View>
                <ThemedText className="text-sm leading-5">{safeFlavor.text}</ThemedText>
              </View>
            )}
          </View>

          <StatsSection stats={detail.stats} />

          <TypeMatchupSection
            weaknesses={detail.weaknesses}
            resistances={detail.resistances}
            immunities={detail.immunities}
          />

          <AbilitiesSection
            abilities={detail.abilities}
            pastAbilitiesSummary={detail.pastAbilitiesSummary}
          />

          {detail.evolutionChain && (
            <EvolutionChainSection
              chain={detail.evolutionChain}
              currentSpeciesId={detail.speciesId}
              onSelectSpecies={navigateSpecies}
            />
          )}

          <DetailSectionCard title="Profile & Breeding">
            <InfoStatGrid items={trainingInfoItems} />
            {detail.pastTypesSummary.length > 0 && (
              <ThemedText themeColor="textSecondary" className="text-xs">
                Past types: {detail.pastTypesSummary.join(' · ')}
              </ThemedText>
            )}
            {detail.heldItems.length > 0 && (
              <ThemedText themeColor="textSecondary" className="text-xs">
                Wild held items:{' '}
                {detail.heldItems.map((h) => `${h.label} (${h.rarity}%)`).join(', ')}
              </ThemedText>
            )}
          </DetailSectionCard>

          {detail.pokedexNumbers.length > 0 && (
            <DetailSectionCard title="Regional Dex Numbers">
              <View className="flex-row flex-wrap gap-1.5">
                {detail.pokedexNumbers.map((entry) => (
                  <View
                    key={`${entry.dexLabel}-${entry.entryNumber}`}
                    className="rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-950/60">
                    <ThemedText className="text-xs font-semibold">
                      {entry.dexLabel}: #{entry.entryNumber}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </DetailSectionCard>
          )}

          <FormsGallerySection detail={detail} />

          <EncountersSection encounters={detail.encounters} />

          <MovesSection moves={detail.moves} />
        </ScrollView>
      ) : null}
    </ThemedView>
  );
}
