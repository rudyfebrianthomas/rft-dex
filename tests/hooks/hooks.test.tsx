import { QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';

import { findGameById } from '@/constants/games';
import { useIsClient } from '@/hooks/use-is-client';
import { useLivingDexEntries } from '@/hooks/use-living-dex-entries';
import { usePokedex } from '@/hooks/use-pokedex';
import { usePokemonDetail } from '@/hooks/use-pokemon-detail';
import * as pokeapi from '@/lib/pokeapi';
import * as pokeapiDetail from '@/lib/pokeapi-detail';
import { createTestQueryClient } from '../helpers/render-with-providers';

describe('hooks suite', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('useIsClient returns true in client runtime', async () => {
    const { result } = await renderHook(() => useIsClient());
    expect(result.current).toBe(true);
  });

  it('usePokedex loads entries and enriches with types when includeTypes is true', async () => {
    jest.spyOn(pokeapi, 'fetchPokedexForGame').mockResolvedValue([
      {
        speciesId: 25,
        dexNumber: '#0025',
        name: 'Pikachu',
        spriteUrl: 'https://img/25.png',
        types: [],
      },
    ]);
    jest.spyOn(pokeapi, 'fetchPokemonTypeMap').mockResolvedValue({ 25: ['electric'] });

    const client = createTestQueryClient();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result } = await renderHook(() => usePokedex(findGameById('rb')), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.pokemon[0]?.types).toEqual(['electric']);
    });
  });

  it('useLivingDexEntries skips types fetch and builds mode + shiny slots', async () => {
    jest.spyOn(pokeapi, 'fetchPokedexForGame').mockResolvedValue([
      {
        speciesId: 25,
        dexNumber: '#0025',
        name: 'Pikachu',
        spriteUrl: 'https://img/25.png',
        types: [],
      },
    ]);
    const typeSpy = jest.spyOn(pokeapi, 'fetchPokemonTypeMap');

    const client = createTestQueryClient();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result } = await renderHook(
      () => useLivingDexEntries(findGameById('sv'), 'living-form', true),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(typeSpy).not.toHaveBeenCalled();
    expect(result.current.entries[0].spriteUrl).toContain('/shiny/25.png');
    expect(result.current.entries.some((e) => e.slotKey === '25-female')).toBe(true);
  });

  it('usePokemonDetail skips invalid species IDs and returns loaded detail', async () => {
    const spy = jest.spyOn(pokeapiDetail, 'fetchPokemonFullDetail').mockResolvedValue({
      speciesId: 25,
      pokemonId: 25,
      dexNumber: '#0025',
      name: 'Pikachu',
      varietySlug: 'pikachu',
    } as never);

    const client = createTestQueryClient();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result: invalid } = await renderHook(() => usePokemonDetail(0), { wrapper });
    expect(spy).not.toHaveBeenCalled();
    expect(invalid.current.detail).toBeUndefined();

    const { result: valid } = await renderHook(() => usePokemonDetail(25), { wrapper });
    await waitFor(() => {
      expect(valid.current.loading).toBe(false);
    });
    expect(valid.current.detail?.name).toBe('Pikachu');
  });
});
