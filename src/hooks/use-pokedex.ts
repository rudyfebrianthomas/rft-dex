import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { fetchPokedexForGame, fetchPokemonTypeMap } from '@/lib/pokeapi';
import type { PokemonEntry, PokemonGame } from '@/types/pokemon';

type UsePokedexResult = {
  pokemon: PokemonEntry[];
  loading: boolean;
  error: string | null;
  reload: () => void;
};

type UsePokedexOptions = {
  includeTypes?: boolean;
};

/** Queries PokeAPI entries and Pokemon types via TanStack Query. */
export function usePokedex(
  game: PokemonGame,
  { includeTypes = true }: UsePokedexOptions = {}
): UsePokedexResult {
  const pokedexKey = game.pokedexIds.join(',');

  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['pokedex', pokedexKey],
    queryFn: ({ signal }) => fetchPokedexForGame(game, signal),
  });

  const { data: typeMap } = useQuery({
    queryKey: ['pokemon-types'],
    queryFn: ({ signal }) => fetchPokemonTypeMap(signal),
    staleTime: 1000 * 60 * 60 * 24,
    enabled: includeTypes,
  });

  const pokemon = useMemo(() => {
    if (!data) {
      return [];
    }
    if (!includeTypes || !typeMap) {
      return data;
    }
    return data.map((entry) => ({
      ...entry,
      types: typeMap[entry.speciesId] ?? entry.types,
    }));
  }, [data, includeTypes, typeMap]);

  const reload = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    pokemon,
    loading: isPending,
    error: error instanceof Error ? error.message : error ? 'Failed to load Pokedex' : null,
    reload,
  };
}
