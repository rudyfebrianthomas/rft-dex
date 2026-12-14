import { POKEMON_TYPE_CONFIG, POKEMON_TYPE_IDS } from '@/constants/pokemon-types';
import {
  compareGamesNewestFirst,
  formatGameLabel,
  formatGenerationLabel,
  formatPokedexNumber,
  formatPokemonName,
  getPokemonSpriteUrl,
  getPokemonVariantSpriteUrl,
  parsePokemonId,
} from '@/lib/pokeapi';
import type {
  PokeApiNamedResource,
  PokemonAbilityDetail,
  PokemonEncounterLocation,
  PokemonEvolutionNode,
  PokemonFlavorEntry,
  PokemonFormInfo,
  PokemonFullDetail,
  PokemonMoveDetail,
  PokemonTypeMatchup,
  PokemonTypeName,
} from '@/types/pokemon';

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
};

type RawPokemonAbility = {
  ability: PokeApiNamedResource;
  is_hidden: boolean;
  slot: number;
};

type RawSprites = {
  front_default: string | null;
  front_shiny: string | null;
  front_female: string | null;
  front_shiny_female: string | null;
  other?: {
    home?: {
      front_default?: string | null;
      front_shiny?: string | null;
      front_female?: string | null;
      front_shiny_female?: string | null;
    };
    'official-artwork'?: {
      front_default?: string | null;
      front_shiny?: string | null;
    };
    showdown?: {
      front_default?: string | null;
      front_shiny?: string | null;
      front_female?: string | null;
      front_shiny_female?: string | null;
    };
  };
};

type RawPokemonResponse = {
  id: number;
  name: string;
  base_experience: number | null;
  height: number;
  weight: number;
  abilities: RawPokemonAbility[];
  past_abilities?: {
    generation: PokeApiNamedResource;
    abilities: { ability: PokeApiNamedResource | null; is_hidden: boolean; slot: number }[];
  }[];
  past_types?: {
    generation: PokeApiNamedResource;
    types: { slot: number; type: PokeApiNamedResource }[];
  }[];
  forms: PokeApiNamedResource[];
  held_items: {
    item: PokeApiNamedResource;
    version_details: { rarity: number; version: PokeApiNamedResource }[];
  }[];
  moves: {
    move: PokeApiNamedResource;
    version_group_details: {
      level_learned_at: number;
      move_learn_method: PokeApiNamedResource;
      version_group: PokeApiNamedResource;
    }[];
  }[];
  sprites: RawSprites;
  cries?: {
    latest?: string | null;
    legacy?: string | null;
  };
  stats: {
    base_stat: number;
    effort: number;
    stat: PokeApiNamedResource;
  }[];
  types: {
    slot: number;
    type: PokeApiNamedResource;
  }[];
};

type RawSpeciesResponse = {
  id: number;
  name: string;
  gender_rate: number;
  capture_rate: number;
  base_happiness: number | null;
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  hatch_counter: number | null;
  has_gender_differences: boolean;
  forms_switchable: boolean;
  growth_rate: PokeApiNamedResource | null;
  pokedex_numbers: { entry_number: number; pokedex: PokeApiNamedResource }[];
  egg_groups: PokeApiNamedResource[];
  color: PokeApiNamedResource | null;
  shape: PokeApiNamedResource | null;
  habitat: PokeApiNamedResource | null;
  generation: PokeApiNamedResource | null;
  evolution_chain: { url: string } | null;
  names: { language: PokeApiNamedResource; name: string }[];
  genera: { language: PokeApiNamedResource; genus: string }[];
  flavor_text_entries: {
    flavor_text: string;
    language: PokeApiNamedResource;
    version: PokeApiNamedResource;
  }[];
  varieties: { is_default: boolean; pokemon: PokeApiNamedResource }[];
};

type RawEvolutionDetail = {
  item: PokeApiNamedResource | null;
  trigger: PokeApiNamedResource | null;
  gender: number | null;
  held_item: PokeApiNamedResource | null;
  known_move: PokeApiNamedResource | null;
  known_move_type: PokeApiNamedResource | null;
  location: PokeApiNamedResource | null;
  min_level: number | null;
  min_happiness: number | null;
  min_beauty: number | null;
  min_affection: number | null;
  needs_overworld_rain: boolean;
  party_species: PokeApiNamedResource | null;
  party_type: PokeApiNamedResource | null;
  relative_physical_stats: number | null;
  time_of_day: string;
  trade_species: PokeApiNamedResource | null;
  turn_upside_down: boolean;
};

type RawEvolutionChainNode = {
  species: PokeApiNamedResource;
  evolution_details: RawEvolutionDetail[];
  evolves_to: RawEvolutionChainNode[];
};

type RawAbilityResponse = {
  name: string;
  effect_entries: {
    effect: string;
    short_effect: string;
    language: PokeApiNamedResource;
  }[];
  flavor_text_entries: {
    flavor_text: string;
    language: PokeApiNamedResource;
  }[];
};

type RawTypeRelationsResponse = {
  damage_relations: {
    double_damage_from: PokeApiNamedResource[];
    half_damage_from: PokeApiNamedResource[];
    no_damage_from: PokeApiNamedResource[];
  };
};

type RawEncounterEntry = {
  location_area: PokeApiNamedResource;
  version_details: { version: PokeApiNamedResource }[];
};

function isPokemonTypeName(value: string): value is PokemonTypeName {
  return value in POKEMON_TYPE_CONFIG;
}

function cleanText(raw: string): string {
  return raw
    .replace(/\u00ad\s*/g, '')
    .replace(/[\f\n\r]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatEvolutionTrigger(details: readonly RawEvolutionDetail[]): string {
  if (details.length === 0) {
    return '';
  }

  const d = details[0];
  const parts: string[] = [];

  if (d.min_level) {
    parts.push(`Lv. ${d.min_level}`);
  } else if (d.trigger?.name === 'use-item' && d.item) {
    parts.push(formatPokemonName(d.item.name));
  } else if (d.trigger?.name === 'trade') {
    parts.push(
      d.trade_species ? `Trade w/ ${formatPokemonName(d.trade_species.name)}` : 'Trade'
    );
  } else if (d.trigger?.name === 'shed') {
    parts.push('Lv. 20 (Empty slot + Pokeball)');
  } else if (d.trigger?.name && d.trigger.name !== 'level-up') {
    parts.push(formatPokemonName(d.trigger.name));
  }

  if (d.held_item) parts.push(`Hold ${formatPokemonName(d.held_item.name)}`);
  if (d.min_happiness) parts.push(`Friendship ${d.min_happiness}+`);
  if (d.min_affection) parts.push(`Affection ${d.min_affection}+`);
  if (d.min_beauty) parts.push(`Beauty ${d.min_beauty}+`);
  if (d.known_move) parts.push(`Know ${formatPokemonName(d.known_move.name)}`);
  if (d.known_move_type) parts.push(`${formatPokemonName(d.known_move_type.name)} move`);
  if (d.location) parts.push(`at ${formatPokemonName(d.location.name)}`);
  if (d.time_of_day) parts.push(formatPokemonName(d.time_of_day));
  if (d.gender === 1) parts.push('Female');
  if (d.gender === 2) parts.push('Male');
  if (d.needs_overworld_rain) parts.push('Rain');
  if (d.turn_upside_down) parts.push('Upside down');
  if (d.party_species) parts.push(`w/ ${formatPokemonName(d.party_species.name)}`);
  if (d.party_type) parts.push(`w/ ${formatPokemonName(d.party_type.name)} ally`);
  if (d.relative_physical_stats === 1) parts.push('Atk > Def');
  if (d.relative_physical_stats === -1) parts.push('Atk < Def');
  if (d.relative_physical_stats === 0) parts.push('Atk = Def');

  return parts.length > 0 ? parts.join(' · ') : 'Special';
}

function mapEvolutionChain(node: RawEvolutionChainNode): PokemonEvolutionNode {
  const speciesId = parsePokemonId(node.species.url);
  return {
    speciesId,
    name: formatPokemonName(node.species.name),
    dexNumber: formatPokedexNumber(speciesId),
    spriteUrl: getPokemonSpriteUrl(speciesId),
    triggerLabel: formatEvolutionTrigger(node.evolution_details),
    evolvesTo: node.evolves_to.map(mapEvolutionChain),
  };
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`PokeAPI request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

async function fetchOptionalJson<T>(url: string, signal?: AbortSignal): Promise<T | null> {
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function computeTypeMatchups(typeResponses: readonly RawTypeRelationsResponse[]) {
  const multipliers = new Map<PokemonTypeName, number>();
  for (const typeId of POKEMON_TYPE_IDS) {
    multipliers.set(typeId, 1);
  }

  for (const response of typeResponses) {
    for (const rel of response.damage_relations.double_damage_from) {
      if (isPokemonTypeName(rel.name)) {
        multipliers.set(rel.name, (multipliers.get(rel.name) ?? 1) * 2);
      }
    }
    for (const rel of response.damage_relations.half_damage_from) {
      if (isPokemonTypeName(rel.name)) {
        multipliers.set(rel.name, (multipliers.get(rel.name) ?? 1) * 0.5);
      }
    }
    for (const rel of response.damage_relations.no_damage_from) {
      if (isPokemonTypeName(rel.name)) {
        multipliers.set(rel.name, 0);
      }
    }
  }

  const weaknesses: PokemonTypeMatchup[] = [];
  const resistances: PokemonTypeMatchup[] = [];
  const immunities: PokemonTypeMatchup[] = [];

  for (const typeName of POKEMON_TYPE_IDS) {
    const multiplier = multipliers.get(typeName) ?? 1;
    if (multiplier === 0) {
      immunities.push({ typeName, multiplier });
    } else if (multiplier > 1) {
      weaknesses.push({ typeName, multiplier });
    } else if (multiplier < 1) {
      resistances.push({ typeName, multiplier });
    }
  }

  weaknesses.sort((a, b) => b.multiplier - a.multiplier);
  resistances.sort((a, b) => a.multiplier - b.multiplier);

  return { weaknesses, resistances, immunities };
}

function mapSpriteSet(raw: RawSprites): PokemonFullDetail['sprites'] {
  return {
    artworkDefault: raw.other?.['official-artwork']?.front_default ?? null,
    artworkShiny: raw.other?.['official-artwork']?.front_shiny ?? null,
    homeDefault: raw.other?.home?.front_default ?? null,
    homeShiny: raw.other?.home?.front_shiny ?? null,
    homeFemale: raw.other?.home?.front_female ?? null,
    homeShinyFemale: raw.other?.home?.front_shiny_female ?? null,
    defaultSprite: raw.front_default,
    shinySprite: raw.front_shiny,
    femaleSprite: raw.front_female,
    shinyFemaleSprite: raw.front_shiny_female,
    showdownDefault: raw.other?.showdown?.front_default ?? null,
    showdownShiny: raw.other?.showdown?.front_shiny ?? null,
    showdownFemale: raw.other?.showdown?.front_female ?? null,
    showdownShinyFemale: raw.other?.showdown?.front_shiny_female ?? null,
  };
}

async function fetchPokemonFormsBatch(
  rawForms: readonly PokeApiNamedResource[],
  fallbackSprites: PokemonFullDetail['sprites'],
  signal?: AbortSignal
): Promise<PokemonFormInfo[]> {
  if (rawForms.length <= 1) {
    return rawForms.map((f) => ({
      name: f.name,
      label: formatPokemonName(f.name),
      homeSpriteUrl: fallbackSprites.homeDefault ?? fallbackSprites.defaultSprite,
      sprites: fallbackSprites,
    }));
  }

  const results: PokemonFormInfo[] = new Array(rawForms.length);
  const concurrency = Math.min(20, rawForms.length);
  let cursor = 0;

  async function worker() {
    while (cursor < rawForms.length) {
      const idx = cursor++;
      const f = rawForms[idx];
      const data = await fetchOptionalJson<{ sprites: RawSprites }>(f.url, signal);
      const mapped = data ? mapSpriteSet(data.sprites) : fallbackSprites;
      results[idx] = {
        name: f.name,
        label: formatPokemonName(f.name),
        homeSpriteUrl:
          mapped.homeDefault ??
          mapped.defaultSprite ??
          fallbackSprites.homeDefault ??
          fallbackSprites.defaultSprite,
        sprites: mapped,
      };
    }
  }

  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}

/** Fetches complete Pokemon details (species, stats, types, abilities, evolutions, encounters, moves). */
export async function fetchPokemonFullDetail(
  speciesId: number,
  varietySlug?: string,
  signal?: AbortSignal
): Promise<PokemonFullDetail> {
  const species = await fetchJson<RawSpeciesResponse>(
    `${POKEAPI_BASE_URL}/pokemon-species/${speciesId}/`,
    signal
  );

  const defaultVariety =
    species.varieties.find((v) => v.is_default)?.pokemon.name ?? species.name;
  const targetSlug = varietySlug || defaultVariety;

  const [pokemon, chainData, rawEncounters] = await Promise.all([
    fetchJson<RawPokemonResponse>(`${POKEAPI_BASE_URL}/pokemon/${targetSlug}/`, signal),
    species.evolution_chain?.url
      ? fetchOptionalJson<{ chain: RawEvolutionChainNode }>(species.evolution_chain.url, signal)
      : Promise.resolve(null),
    fetchOptionalJson<RawEncounterEntry[]>(
      `${POKEAPI_BASE_URL}/pokemon/${species.id}/encounters`,
      signal
    ),
  ]);

  const types = [...pokemon.types]
    .sort((a, b) => a.slot - b.slot)
    .map((slot) => slot.type.name)
    .filter(isPokemonTypeName);

  const sortedAbilities = [...pokemon.abilities].sort((a, b) => a.slot - b.slot);
  const mappedPokemonSprites = mapSpriteSet(pokemon.sprites);
  const [abilityResponses, typeResponses, forms] = await Promise.all([
    Promise.all(
      sortedAbilities.map((item) =>
        fetchOptionalJson<RawAbilityResponse>(item.ability.url, signal)
      )
    ),
    Promise.all(
      types.map((typeName) =>
        fetchOptionalJson<RawTypeRelationsResponse>(
          `${POKEAPI_BASE_URL}/type/${typeName}/`,
          signal
        )
      )
    ),
    fetchPokemonFormsBatch(pokemon.forms, mappedPokemonSprites, signal),
  ]);

  const abilities: PokemonAbilityDetail[] = sortedAbilities.map((item, idx) => {
    const ab = abilityResponses[idx];
    const effect =
      ab?.effect_entries.find((e) => e.language.name === 'en')?.short_effect ??
      ab?.flavor_text_entries.find((e) => e.language.name === 'en')?.flavor_text ??
      '';
    return {
      name: item.ability.name,
      label: formatPokemonName(item.ability.name),
      isHidden: item.is_hidden,
      slot: item.slot,
      effect: cleanText(effect),
    };
  });

  const { weaknesses, resistances, immunities } = computeTypeMatchups(
    typeResponses.filter((r): r is RawTypeRelationsResponse => r !== null)
  );

  const englishName =
    species.names.find((n) => n.language.name === 'en')?.name ?? formatPokemonName(species.name);
  const displayName =
    targetSlug === defaultVariety ? englishName : formatPokemonName(targetSlug);

  const genus =
    species.genera.find((g) => g.language.name === 'en')?.genus ?? 'Pokemon';

  const seenVersions = new Set<string>();
  const flavorEntries: PokemonFlavorEntry[] = [];
  for (const entry of [...species.flavor_text_entries].reverse()) {
    if (entry.language.name !== 'en' || seenVersions.has(entry.version.name)) {
      continue;
    }
    const text = cleanText(entry.flavor_text);
    if (!text) {
      continue;
    }
    seenVersions.add(entry.version.name);
    flavorEntries.push({
      version: entry.version.name,
      versionLabel: formatGameLabel(entry.version.name),
      text,
    });
  }

  flavorEntries.sort((a, b) => compareGamesNewestFirst(a.version, b.version));

  const moves: PokemonMoveDetail[] = [];
  for (const moveItem of pokemon.moves) {
    for (const detail of moveItem.version_group_details) {
      moves.push({
        name: moveItem.move.name,
        label: formatPokemonName(moveItem.move.name),
        learnMethod: detail.move_learn_method.name,
        levelLearnedAt: detail.level_learned_at,
        versionGroup: detail.version_group.name,
      });
    }
  }

  const encounters: PokemonEncounterLocation[] = (rawEncounters ?? [])
    .map((item) => ({
      areaLabel: formatPokemonName(item.location_area.name.replace(/-area$/, '')),
      versions: item.version_details
        .map((v) => formatGameLabel(v.version.name))
        .sort(compareGamesNewestFirst),
    }))
    .sort((a, b) => a.areaLabel.localeCompare(b.areaLabel));

  const pastAbilitiesSummary = (pokemon.past_abilities ?? []).map((item) => {
    const names = item.abilities
      .map((a) => (a.ability ? formatPokemonName(a.ability.name) : 'None'))
      .join(', ');
    return `${formatGenerationLabel(item.generation.name)}: ${names}`;
  });

  const pastTypesSummary = (pokemon.past_types ?? []).map((item) => {
    const names = item.types.map((t) => formatPokemonName(t.type.name)).join(' / ');
    return `${formatGenerationLabel(item.generation.name)}: ${names}`;
  });

  return {
    speciesId: species.id,
    pokemonId: pokemon.id,
    dexNumber: formatPokedexNumber(species.id),
    name: displayName,
    varietySlug: targetSlug,
    genus,
    generationLabel: species.generation
      ? formatGenerationLabel(species.generation.name)
      : 'Unknown',
    isBaby: species.is_baby,
    isLegendary: species.is_legendary,
    isMythical: species.is_mythical,
    hasGenderDifferences: species.has_gender_differences,
    formsSwitchable: species.forms_switchable,
    heightMeters: pokemon.height / 10,
    weightKg: pokemon.weight / 10,
    baseExperience: pokemon.base_experience,
    captureRate: species.capture_rate,
    baseHappiness: species.base_happiness,
    growthRate: species.growth_rate ? formatPokemonName(species.growth_rate.name) : 'Unknown',
    color: species.color ? formatPokemonName(species.color.name) : 'Unknown',
    shape: species.shape ? formatPokemonName(species.shape.name) : 'Unknown',
    habitat: species.habitat ? formatPokemonName(species.habitat.name) : 'Unknown',
    genderRate: species.gender_rate,
    hatchCounter: species.hatch_counter,
    eggGroups: species.egg_groups.map((eg) => formatPokemonName(eg.name)),
    heldItems: pokemon.held_items.map((item) => ({
      name: item.item.name,
      label: formatPokemonName(item.item.name),
      rarity: item.version_details[0]?.rarity ?? 0,
    })),
    pokedexNumbers: species.pokedex_numbers.map((entry) => ({
      dexLabel: formatPokemonName(entry.pokedex.name),
      entryNumber: entry.entry_number,
    })),
    types,
    stats: pokemon.stats.map((s) => ({
      key: s.stat.name,
      label: STAT_LABELS[s.stat.name] ?? formatPokemonName(s.stat.name),
      baseStat: s.base_stat,
      effort: s.effort,
    })),
    abilities,
    pastAbilitiesSummary,
    pastTypesSummary,
    weaknesses,
    resistances,
    immunities,
    flavorEntries,
    varieties: [...species.varieties]
      .sort((a, b) => Number(b.is_default) - Number(a.is_default))
      .map((v) => {
        const varId = parsePokemonId(v.pokemon.url) || species.id;
        return {
          pokemonId: varId,
          slug: v.pokemon.name,
          label: v.is_default ? 'Default' : formatPokemonName(v.pokemon.name),
          isDefault: v.is_default,
          homeSpriteUrl: getPokemonVariantSpriteUrl(`other/home/${varId}.png`),
          fallbackSpriteUrl: getPokemonSpriteUrl(varId),
        };
      }),
    forms,
    evolutionChain: chainData?.chain ? mapEvolutionChain(chainData.chain) : null,
    encounters,
    moves,
    sprites: mappedPokemonSprites,
    cries: {
      latest: pokemon.cries?.latest ?? null,
      legacy: pokemon.cries?.legacy ?? null,
    },
  };
}
