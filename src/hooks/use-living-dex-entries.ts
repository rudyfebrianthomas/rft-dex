import { useMemo } from 'react';

import { buildLivingDexEntries } from '@/constants/dex-modes';
import { usePokedex } from '@/hooks/use-pokedex';
import type { LivingDexMode, LivingDexSlotEntry, PokemonGame } from '@/types/pokemon';

type UseLivingDexEntriesResult = {
  entries: LivingDexSlotEntry[];
  loading: boolean;
  error: string | null;
  reload: () => void;
};

/** Expands cached PokeAPI entries for a tracker's game, locked dex mode, and shiny flag. */
export function useLivingDexEntries(
  game: PokemonGame,
  dexMode: LivingDexMode,
  isShiny = false
): UseLivingDexEntriesResult {
  const { pokemon, loading, error, reload } = usePokedex(game, { includeTypes: false });

  const entries = useMemo(
    () => buildLivingDexEntries(pokemon, game, dexMode, isShiny),
    [dexMode, game, isShiny, pokemon]
  );

  return { entries, loading, error, reload };
}
