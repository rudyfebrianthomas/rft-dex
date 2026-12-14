import { NATIONAL_DEX_GAME, findGameById } from '@/constants/games';
import {
  compareGamesNewestFirst,
  fetchPokedexForGame,
  fetchPokemonTypeMap,
  formatGameLabel,
  formatGenerationLabel,
  formatPokedexNumber,
  formatPokemonName,
  getPokemonSpriteUrl,
  getPokemonVariantSpriteUrl,
  parsePokemonId,
} from '@/lib/pokeapi';

describe('lib/pokeapi helpers', () => {
  it('parses species and pokemon IDs from PokeAPI URLs', () => {
    expect(parsePokemonId('https://pokeapi.co/api/v2/pokemon-species/25/')).toBe(25);
    expect(parsePokemonId('https://pokeapi.co/api/v2/pokemon/1025')).toBe(1025);
    expect(parsePokemonId('invalid-url')).toBe(0);
  });

  it('formats dex numbers, Pokemon names, generations, and sprite URLs', () => {
    expect(formatPokedexNumber(1)).toBe('#0001');
    expect(formatPokedexNumber(1025)).toBe('#1025');
    expect(formatPokemonName('mr-mime')).toBe('Mr Mime');
    expect(formatGenerationLabel('generation-ix')).toBe('Generation IX');
    expect(formatGenerationLabel('custom-gen')).toBe('Custom Gen');
    expect(getPokemonSpriteUrl(25)).toBe(
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png'
    );
    expect(getPokemonVariantSpriteUrl('shiny/25.png')).toBe(
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/25.png'
    );
  });

  it('formats game labels and sorts games newest first', () => {
    expect(formatGameLabel('legends-za')).toBe('Legends: Z-A');
    expect(formatGameLabel('unknown-game')).toBe('Unknown Game');
    const games = ['red', 'scarlet', 'legends-za', 'alpha-unknown'];
    games.sort(compareGamesNewestFirst);
    expect(games).toEqual(['legends-za', 'scarlet', 'red', 'alpha-unknown']);
  });
});

describe('lib/pokeapi fetchers', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('fetches and sorts National Dex entries', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon-species/25/' },
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon-species/1/' },
        ],
      }),
    } as Response);

    const result = await fetchPokedexForGame(NATIONAL_DEX_GAME);
    expect(result.map((e) => e.speciesId)).toEqual([1, 25]);
    expect(result[0].dexNumber).toBe('#0001');
    expect(result[1].name).toBe('Pikachu');
  });

  it('fetches, deduplicates, and sorts merged regional pokedexes', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          pokemon_entries: [
            { entry_number: 2, pokemon_species: { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon-species/25/' } },
            { entry_number: 1, pokemon_species: { name: 'sprigatito', url: 'https://pokeapi.co/api/v2/pokemon-species/906/' } },
          ],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          pokemon_entries: [
            { entry_number: 1, pokemon_species: { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon-species/25/' } },
          ],
        }),
      } as Response);

    globalThis.fetch = fetchMock;

    const sv = findGameById('sv');
    const entries = await fetchPokedexForGame({ ...sv, pokedexIds: ['paldea', 'kitakami'] });
    expect(entries.map((e) => e.speciesId)).toEqual([25, 906]);
    expect(entries[0].dexNumber).toBe('#0025');
  });

  it('throws on non-OK pokedex response', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503 } as Response);
    await expect(fetchPokedexForGame(findGameById('rb'))).rejects.toThrow(
      'PokeAPI request failed (503)'
    );
  });

  it('fetches type map ordered by slot and ignores non-national IDs', async () => {
    globalThis.fetch = jest.fn().mockImplementation((url: string) => {
      if (url.endsWith('/type/fire/')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            pokemon: [
              { slot: 1, pokemon: { name: 'charizard', url: 'https://pokeapi.co/api/v2/pokemon/6/' } },
              { slot: 1, pokemon: { name: 'charizard-mega-x', url: 'https://pokeapi.co/api/v2/pokemon/10034/' } },
            ],
          }),
        } as Response);
      }
      if (url.endsWith('/type/flying/')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            pokemon: [
              { slot: 2, pokemon: { name: 'charizard', url: 'https://pokeapi.co/api/v2/pokemon/6/' } },
            ],
          }),
        } as Response);
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ pokemon: [] }),
      } as Response);
    });

    const typeMap = await fetchPokemonTypeMap();
    expect(typeMap[6]).toEqual(['fire', 'flying']);
    expect(typeMap[10034]).toBeUndefined();
  });
});
