import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';

import { fetchPokemonFullDetail } from '@/lib/pokeapi-detail';
import type { PokemonFullDetail } from '@/types/pokemon';

type UsePokemonDetailResult = {
  detail: PokemonFullDetail | undefined;
  loading: boolean;
  error: string | null;
  reload: () => void;
};

/** Queries full Pokemon details from PokeAPI via TanStack Query. */
export function usePokemonDetail(
  speciesId: number,
  varietySlug?: string
): UsePokemonDetailResult {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['pokemon-detail', speciesId, varietySlug ?? 'default'],
    queryFn: ({ signal }) => fetchPokemonFullDetail(speciesId, varietySlug, signal),
    enabled: Number.isFinite(speciesId) && speciesId > 0,
  });

  const reload = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    detail: data,
    loading: isPending,
    error: error instanceof Error ? error.message : error ? 'Failed to load Pokemon' : null,
    reload,
  };
}
