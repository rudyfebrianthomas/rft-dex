import {
  DEFAULT_GAME,
  GENERATION_RANGES,
  NATIONAL_DEX_GAME,
  POKEMON_GAME_GROUPS,
  findGameById,
} from '@/constants/games';

describe('constants/games', () => {
  it('defines contiguous generation ranges covering #1 to #1025', () => {
    expect(GENERATION_RANGES).toHaveLength(9);
    expect(GENERATION_RANGES[0].minId).toBe(1);
    expect(GENERATION_RANGES[GENERATION_RANGES.length - 1].maxId).toBe(1025);

    for (let i = 1; i < GENERATION_RANGES.length; i++) {
      expect(GENERATION_RANGES[i].minId).toBe(GENERATION_RANGES[i - 1].maxId + 1);
    }
  });

  it('finds national and regional games by id and falls back to DEFAULT_GAME', () => {
    expect(findGameById('all')).toBe(NATIONAL_DEX_GAME);
    expect(findGameById('sv').title).toBe('Scarlet & Violet');
    expect(findGameById('lza').title).toBe('Legends: Z-A');
    expect(findGameById('unknown-game-id')).toBe(DEFAULT_GAME);
  });

  it('has unique game IDs across all groups', () => {
    const ids = POKEMON_GAME_GROUPS.flatMap((group) => group.games.map((g) => g.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
