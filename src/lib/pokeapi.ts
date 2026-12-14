import { POKEMON_TYPE_IDS } from '@/constants/pokemon-types';
import type {
  PokeApiListResponse,
  PokeApiPokedexResponse,
  PokeApiTypeResponse,
  PokemonEntry,
  PokemonGame,
  PokemonTypeName,
} from '@/types/pokemon';

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';
const POKEAPI_SPECIES_URL = `${POKEAPI_BASE_URL}/pokemon-species?limit=100000&offset=0`;
const SPRITE_BASE_URL =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
const MAX_NATIONAL_SPECIES_ID = 1025;

export function parsePokemonId(resourceUrl: string): number {
  const match = resourceUrl.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

export function formatPokedexNumber(id: number): string {
  return `#${String(id).padStart(4, '0')}`;
}

export function formatPokemonName(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

// Ordered newest to oldest across PokeAPI versions and version groups.
const GAME_SLUG_ENTRIES: readonly (readonly [string, string])[] = [
  ['champions', 'Champions'],
  ['mega-dimension', 'Mega Dimension'],
  ['legends-za', 'Legends: Z-A'],
  ['the-indigo-disk', 'The Indigo Disk'],
  ['the-indigo-disk-violet', 'The Indigo Disk (Violet)'],
  ['the-indigo-disk-scarlet', 'The Indigo Disk (Scarlet)'],
  ['the-teal-mask', 'The Teal Mask'],
  ['the-teal-mask-violet', 'The Teal Mask (Violet)'],
  ['the-teal-mask-scarlet', 'The Teal Mask (Scarlet)'],
  ['scarlet-violet', 'Scarlet & Violet'],
  ['violet', 'Violet'],
  ['scarlet', 'Scarlet'],
  ['legends-arceus', 'Legends: Arceus'],
  ['brilliant-diamond-shining-pearl', 'Brilliant Diamond & Shining Pearl'],
  ['shining-pearl', 'Shining Pearl'],
  ['brilliant-diamond', 'Brilliant Diamond'],
  ['the-crown-tundra', 'The Crown Tundra'],
  ['the-crown-tundra-shield', 'Crown Tundra (Shield)'],
  ['the-crown-tundra-sword', 'Crown Tundra (Sword)'],
  ['the-isle-of-armor', 'The Isle of Armor'],
  ['the-isle-of-armor-shield', 'Isle of Armor (Shield)'],
  ['the-isle-of-armor-sword', 'Isle of Armor (Sword)'],
  ['sword-shield', 'Sword & Shield'],
  ['shield', 'Shield'],
  ['sword', 'Sword'],
  ['lets-go-pikachu-lets-go-eevee', "Let's Go Pikachu & Eevee"],
  ['lets-go-eevee', "Let's Go Eevee"],
  ['lets-go-pikachu', "Let's Go Pikachu"],
  ['ultra-sun-ultra-moon', 'Ultra Sun & Ultra Moon'],
  ['ultra-moon', 'Ultra Moon'],
  ['ultra-sun', 'Ultra Sun'],
  ['sun-moon', 'Sun & Moon'],
  ['moon', 'Moon'],
  ['sun', 'Sun'],
  ['omega-ruby-alpha-sapphire', 'Omega Ruby & Alpha Sapphire'],
  ['alpha-sapphire', 'Alpha Sapphire'],
  ['omega-ruby', 'Omega Ruby'],
  ['x-y', 'X & Y'],
  ['y', 'Y'],
  ['x', 'X'],
  ['black-2-white-2', 'Black 2 & White 2'],
  ['white-2', 'White 2'],
  ['black-2', 'Black 2'],
  ['black-white', 'Black & White'],
  ['white', 'White'],
  ['black', 'Black'],
  ['heartgold-soulsilver', 'HeartGold & SoulSilver'],
  ['soulsilver', 'SoulSilver'],
  ['heartgold', 'HeartGold'],
  ['platinum', 'Platinum'],
  ['diamond-pearl', 'Diamond & Pearl'],
  ['pearl', 'Pearl'],
  ['diamond', 'Diamond'],
  ['xd', 'XD'],
  ['colosseum', 'Colosseum'],
  ['firered-leafgreen', 'FireRed & LeafGreen'],
  ['leafgreen', 'LeafGreen'],
  ['firered', 'FireRed'],
  ['emerald', 'Emerald'],
  ['ruby-sapphire', 'Ruby & Sapphire'],
  ['sapphire', 'Sapphire'],
  ['ruby', 'Ruby'],
  ['crystal', 'Crystal'],
  ['gold-silver', 'Gold & Silver'],
  ['silver', 'Silver'],
  ['gold', 'Gold'],
  ['yellow', 'Yellow'],
  ['red-blue', 'Red & Blue'],
  ['blue', 'Blue'],
  ['red', 'Red'],
  ['red-green-japan', 'Red & Green (JP)'],
  ['blue-japan', 'Blue (JP)'],
  ['green-japan', 'Green (JP)'],
  ['red-japan', 'Red (JP)'],
];

const GAME_SLUG_LABELS: Record<string, string> = {};
const GAME_SORT_RANK: Record<string, number> = {};
GAME_SLUG_ENTRIES.forEach(([slug, label], index) => {
  GAME_SLUG_LABELS[slug] = label;
  GAME_SORT_RANK[slug] = index;
  if (!(label in GAME_SORT_RANK)) {
    GAME_SORT_RANK[label] = index;
  }
});

export function formatGameLabel(slug: string): string {
  return GAME_SLUG_LABELS[slug] ?? formatPokemonName(slug);
}

export function compareGamesNewestFirst(a: string, b: string): number {
  const rankA = GAME_SORT_RANK[a] ?? Number.MAX_SAFE_INTEGER;
  const rankB = GAME_SORT_RANK[b] ?? Number.MAX_SAFE_INTEGER;
  if (rankA !== rankB) {
    return rankA - rankB;
  }
  return a.localeCompare(b);
}

export function formatGenerationLabel(slug: string): string {
  const match = slug.match(/^generation-([ivx]+)$/i);
  if (match) {
    return `Generation ${match[1].toUpperCase()}`;
  }
  return formatPokemonName(slug);
}

export function getPokemonSpriteUrl(speciesId: number): string {
  return `${SPRITE_BASE_URL}/${speciesId}.png`;
}

export function getPokemonVariantSpriteUrl(spriteFile: string): string {
  return `${SPRITE_BASE_URL}/${spriteFile}`;
}

async function fetchNationalPokedex(signal?: AbortSignal): Promise<PokemonEntry[]> {
  const response = await fetch(POKEAPI_SPECIES_URL, { signal });
  if (!response.ok) {
    throw new Error(`PokeAPI request failed (${response.status})`);
  }

  const data = (await response.json()) as PokeApiListResponse;
  return data.results
    .map((item) => {
      const speciesId = parsePokemonId(item.url);
      return {
        speciesId,
        dexNumber: formatPokedexNumber(speciesId),
        name: formatPokemonName(item.name),
        spriteUrl: getPokemonSpriteUrl(speciesId),
        types: [],
      };
    })
    .filter((entry) => entry.speciesId > 0)
    .sort((a, b) => a.speciesId - b.speciesId);
}

async function fetchRegionalPokedex(
  pokedexIds: readonly string[],
  signal?: AbortSignal
): Promise<PokemonEntry[]> {
  const responses = await Promise.all(
    pokedexIds.map(async (pokedexId) => {
      const response = await fetch(`${POKEAPI_BASE_URL}/pokedex/${pokedexId}/`, { signal });
      if (!response.ok) {
        throw new Error(`PokeAPI request failed (${response.status})`);
      }
      return (await response.json()) as PokeApiPokedexResponse;
    })
  );

  const isMergedMultiDex = pokedexIds.length > 1;
  const seenSpecies = new Set<number>();
  const entries: PokemonEntry[] = [];

  for (const dex of responses) {
    const sorted = [...dex.pokemon_entries].sort((a, b) => a.entry_number - b.entry_number);
    for (const item of sorted) {
      const speciesId = parsePokemonId(item.pokemon_species.url);
      if (speciesId <= 0 || seenSpecies.has(speciesId)) {
        continue;
      }
      seenSpecies.add(speciesId);
      const displayNumber = isMergedMultiDex ? speciesId : item.entry_number;
      entries.push({
        speciesId,
        dexNumber: formatPokedexNumber(displayNumber),
        name: formatPokemonName(item.pokemon_species.name),
        spriteUrl: getPokemonSpriteUrl(speciesId),
        types: [],
      });
    }
  }

  if (isMergedMultiDex) {
    entries.sort((a, b) => a.speciesId - b.speciesId);
  }

  return entries;
}

/** Fetches all Pokedex entries for the selected Pokemon game. */
export async function fetchPokedexForGame(
  game: PokemonGame,
  signal?: AbortSignal
): Promise<PokemonEntry[]> {
  return game.id === 'all'
    ? fetchNationalPokedex(signal)
    : fetchRegionalPokedex(game.pokedexIds, signal);
}

/** Fetches primary and secondary types for all base Pokemon species in 18 type requests. */
export async function fetchPokemonTypeMap(
  signal?: AbortSignal
): Promise<Record<number, readonly PokemonTypeName[]>> {
  const responses = await Promise.all(
    POKEMON_TYPE_IDS.map(async (typeName) => {
      const response = await fetch(`${POKEAPI_BASE_URL}/type/${typeName}/`, { signal });
      if (!response.ok) {
        throw new Error(`PokeAPI type request failed (${response.status})`);
      }
      const data = (await response.json()) as PokeApiTypeResponse;
      return { typeName, entries: data.pokemon };
    })
  );

  const slotsBySpecies = new Map<number, { slot: number; typeName: PokemonTypeName }[]>();

  for (const { typeName, entries } of responses) {
    for (const item of entries) {
      const id = parsePokemonId(item.pokemon.url);
      if (id < 1 || id > MAX_NATIONAL_SPECIES_ID) {
        continue;
      }
      const list = slotsBySpecies.get(id) ?? [];
      list.push({ slot: item.slot, typeName });
      slotsBySpecies.set(id, list);
    }
  }

  const typeMap: Record<number, readonly PokemonTypeName[]> = {};
  for (const [id, list] of slotsBySpecies) {
    list.sort((a, b) => a.slot - b.slot);
    const ordered: PokemonTypeName[] = [];
    for (const entry of list) {
      if (!ordered.includes(entry.typeName)) {
        ordered.push(entry.typeName);
      }
    }
    typeMap[id] = ordered;
  }

  return typeMap;
}
