import {
  LIVING_DEX_MODES,
  buildLivingDexEntries,
  findDexMode,
  getGameGeneration,
} from '@/constants/dex-modes';
import { NATIONAL_DEX_GAME, findGameById } from '@/constants/games';
import type { PokemonEntry } from '@/types/pokemon';

const SAMPLE_ENTRIES: PokemonEntry[] = [
  {
    speciesId: 25,
    dexNumber: '#0025',
    name: 'Pikachu',
    spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
    types: ['electric'],
  },
  {
    speciesId: 26,
    dexNumber: '#0026',
    name: 'Raichu',
    spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/26.png',
    types: ['electric'],
  },
  {
    speciesId: 83,
    dexNumber: '#0083',
    name: "Farfetch'd",
    spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/83.png',
    types: ['normal', 'flying'],
  },
  {
    speciesId: 865,
    dexNumber: '#0865',
    name: "Sirfetch'd",
    spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/865.png',
    types: ['fighting'],
  },
];

describe('constants/dex-modes', () => {
  it('resolves valid dex modes and defaults unknown modes to living', () => {
    expect(findDexMode('final-form-form').id).toBe('final-form-form');
    expect(findDexMode(null).id).toBe('living');
    expect(findDexMode('bogus').id).toBe(LIVING_DEX_MODES[0].id);
  });

  it('maps games to expected generations', () => {
    expect(getGameGeneration('rb')).toBe(1);
    expect(getGameGeneration('gs')).toBe(2);
    expect(getGameGeneration('dp')).toBe(4);
    expect(getGameGeneration('sv')).toBe(9);
    expect(getGameGeneration('unlisted')).toBe(9);
  });

  it('returns empty array when basePokemon is empty', () => {
    expect(buildLivingDexEntries([], NATIONAL_DEX_GAME, 'living')).toEqual([]);
  });

  it('builds living dex slots and shiny sprite URLs cleanly', () => {
    const rbGame = findGameById('rb');
    const normalSlots = buildLivingDexEntries(SAMPLE_ENTRIES.slice(0, 2), rbGame, 'living', false);
    const shinySlots = buildLivingDexEntries(SAMPLE_ENTRIES.slice(0, 2), rbGame, 'living', true);

    expect(normalSlots.map((s) => s.slotKey)).toEqual(['25', '26']);
    expect(normalSlots[0].spriteUrl).toContain('/sprites/pokemon/25.png');
    expect(shinySlots[0].spriteUrl).toContain('/sprites/pokemon/shiny/25.png');
  });

  it('includes female gender diffs and boxable alt forms filtered by game generation', () => {
    const gen1Slots = buildLivingDexEntries(
      SAMPLE_ENTRIES.slice(0, 2),
      findGameById('rb'),
      'living-form',
      false
    );
    expect(gen1Slots.some((s) => s.slotKey === '25-female')).toBe(false);
    expect(gen1Slots.some((s) => s.slotKey === 'raichu-alola')).toBe(false);

    const gen8Slots = buildLivingDexEntries(
      SAMPLE_ENTRIES.slice(0, 2),
      findGameById('swsh'),
      'living-form',
      true
    );
    expect(gen8Slots.find((s) => s.slotKey === '25-female')?.spriteUrl).toContain(
      '/shiny/female/25.png'
    );
    expect(gen8Slots.some((s) => s.slotKey === 'raichu-alola')).toBe(true);
    expect(gen8Slots.some((s) => s.slotKey === 'pikachu-world-cap')).toBe(true);
  });

  it('filters final-form and handles regional-only evolutions correctly', () => {
    const swshGame = findGameById('swsh');
    const finalSlots = buildLivingDexEntries(SAMPLE_ENTRIES, swshGame, 'final-form');
    const keys = finalSlots.map((s) => s.slotKey);

    expect(keys).not.toContain('25');
    expect(keys).toContain('26');
    // Galar has Sirfetch'd (#865), so Farfetch'd (#83) is skipped in regional final-form
    expect(keys).not.toContain('83');
    expect(keys).toContain('865');

    // National Dex keeps Farfetch'd because standard Farfetch'd does not evolve
    const nationalFinal = buildLivingDexEntries(
      SAMPLE_ENTRIES,
      NATIONAL_DEX_GAME,
      'final-form-form'
    );
    expect(nationalFinal.some((s) => s.slotKey === '83')).toBe(true);
    expect(nationalFinal.some((s) => s.slotKey === 'farfetchd-galar')).toBe(false);
  });
});
