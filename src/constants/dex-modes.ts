import {
  BOXABLE_ALT_FORMS,
  EVOLVES_TO_MAP,
  FEMALE_SPRITE_OVERRIDES,
  GENDER_DIFF_SPECIES_IDS,
} from '@/constants/dex-metadata';
import { getPokemonSpriteUrl, getPokemonVariantSpriteUrl } from '@/lib/pokeapi';
import type { LivingDexModeOption } from '@/types/app';
import type {
  LivingDexMode,
  LivingDexSlotEntry,
  PokemonEntry,
  PokemonGame,
} from '@/types/pokemon';

export type { LivingDexModeOption } from '@/types/app';

export const DEFAULT_LIVING_DEX_MODE: LivingDexMode = 'living';

export const LIVING_DEX_MODES: readonly LivingDexModeOption[] = [
  {
    id: 'living',
    label: 'Living Dex',
    shortLabel: 'Living',
    description: 'One of every Pokemon species in the game',
    icon: 'pokeball',
  },
  {
    id: 'living-form',
    label: 'Living Form Dex',
    shortLabel: 'Living Form',
    description: 'Includes boxable alternate forms and gender diffs',
    icon: 'shape-outline',
  },
  {
    id: 'final-form',
    label: 'Final Form Dex',
    shortLabel: 'Final Form',
    description: 'Only final evolutions of every Pokemon',
    icon: 'chevron-triple-up',
  },
  {
    id: 'final-form-form',
    label: 'Final Form Form Dex',
    shortLabel: 'Final + Form',
    description: 'Final evolutions with boxable forms and gender diffs',
    icon: 'crown-outline',
  },
];

const GAME_GENERATIONS: Record<string, number> = {
  rb: 1,
  y: 1,
  gs: 2,
  c: 2,
  rs: 3,
  e: 3,
  frlg: 3,
  dp: 4,
  pt: 4,
  hgss: 4,
  bw: 5,
  b2w2: 5,
  xy: 6,
  oras: 6,
  sm: 7,
  usum: 7,
  lgpe: 7,
  swsh: 8,
  bdsp: 8,
  la: 8,
  sv: 9,
  lza: 9,
  all: 9,
};

// Base species whose standard form never evolves; only a regional/alt form evolves.
const REGIONAL_ONLY_EVO_TARGETS: Record<number, number> = {
  83: 865,
  122: 866,
  211: 904,
  222: 864,
  264: 862,
  550: 902,
};

export function findDexMode(mode: string | null | undefined): LivingDexModeOption {
  return (
    LIVING_DEX_MODES.find((option) => option.id === mode) ?? LIVING_DEX_MODES[0]
  );
}

export function getGameGeneration(gameId: string): number {
  return GAME_GENERATIONS[gameId] ?? 9;
}

function isBaseFinalEvolution(
  speciesId: number,
  gameId: string,
  dexSpeciesSet: ReadonlySet<number>
): boolean {
  const children = EVOLVES_TO_MAP[speciesId];
  if (children?.some((childId) => dexSpeciesSet.has(childId))) {
    return false;
  }

  if (gameId !== 'all') {
    const regionalTarget = REGIONAL_ONLY_EVO_TARGETS[speciesId];
    if (regionalTarget && dexSpeciesSet.has(regionalTarget)) {
      return false;
    }
  }

  return true;
}

/** Expands and filters Pokedex entries according to the tracker's locked Living Dex mode and shiny flag. */
export function buildLivingDexEntries(
  basePokemon: readonly PokemonEntry[],
  game: PokemonGame,
  dexMode: LivingDexMode,
  isShiny = false
): LivingDexSlotEntry[] {
  if (basePokemon.length === 0) {
    return [];
  }

  const includeForms = dexMode === 'living-form' || dexMode === 'final-form-form';
  const finalOnly = dexMode === 'final-form' || dexMode === 'final-form-form';
  const gameGen = getGameGeneration(game.id);
  const dexSpeciesSet = new Set(basePokemon.map((entry) => entry.speciesId));
  const spritePrefix = isShiny ? 'shiny/' : '';
  const result: LivingDexSlotEntry[] = [];

  for (const entry of basePokemon) {
    if (finalOnly && !isBaseFinalEvolution(entry.speciesId, game.id, dexSpeciesSet)) {
      continue;
    }

    result.push({
      ...entry,
      spriteUrl: isShiny
        ? getPokemonVariantSpriteUrl(`shiny/${entry.speciesId}.png`)
        : getPokemonSpriteUrl(entry.speciesId),
      slotKey: String(entry.speciesId),
    });

    if (!includeForms) {
      continue;
    }

    if (gameGen >= 4 && GENDER_DIFF_SPECIES_IDS.has(entry.speciesId)) {
      const femaleFile =
        FEMALE_SPRITE_OVERRIDES[entry.speciesId] ?? `female/${entry.speciesId}.png`;
      result.push({
        ...entry,
        slotKey: `${entry.speciesId}-female`,
        name: `${entry.name} (F)`,
        spriteUrl: getPokemonVariantSpriteUrl(`${spritePrefix}${femaleFile}`),
      });
    }

    const altForms = BOXABLE_ALT_FORMS[entry.speciesId];
    if (!altForms) {
      continue;
    }

    for (const form of altForms) {
      if (form.gen > gameGen) {
        continue;
      }
      if (finalOnly && form.evolves) {
        continue;
      }
      result.push({
        ...entry,
        slotKey: form.key,
        name: form.name,
        spriteUrl: getPokemonVariantSpriteUrl(`${spritePrefix}${form.spriteFile}`),
      });
    }
  }

  return result;
}
