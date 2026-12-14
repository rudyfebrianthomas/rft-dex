import { fireEvent, screen, waitFor } from '@testing-library/react-native';

const mockUsePokemonDetail = jest.fn();
jest.mock('@/hooks/use-pokemon-detail', () => ({
  usePokemonDetail: (...args: unknown[]) => mockUsePokemonDetail(...args),
}));

import PokemonDetailScreen from '@/app/pokemon/[id]';
import type { PokemonFullDetail } from '@/types/pokemon';
import { mockAudioPlayer, mockRouter } from '../setup';
import { renderWithProviders } from '../helpers/render-with-providers';

const SAMPLE_DETAIL: PokemonFullDetail = {
  speciesId: 25,
  pokemonId: 25,
  dexNumber: '#0025',
  name: 'Pikachu',
  varietySlug: 'pikachu',
  genus: 'Mouse Pokémon',
  generationLabel: 'Generation I',
  isBaby: false,
  isLegendary: false,
  isMythical: false,
  hasGenderDifferences: true,
  formsSwitchable: false,
  heightMeters: 0.4,
  weightKg: 6.0,
  baseExperience: 112,
  captureRate: 190,
  baseHappiness: 50,
  growthRate: 'Medium',
  color: 'Yellow',
  shape: 'Quadruped',
  habitat: 'Forest',
  genderRate: 4,
  hatchCounter: 10,
  eggGroups: ['Ground', 'Fairy'],
  heldItems: [{ name: 'light-ball', label: 'Light Ball', rarity: 5 }],
  pokedexNumbers: [{ dexLabel: 'National', entryNumber: 25 }],
  types: ['electric'],
  stats: [{ key: 'speed', label: 'Speed', baseStat: 90, effort: 2 }],
  abilities: [{ name: 'static', label: 'Static', isHidden: false, slot: 1, effect: 'May paralyze.' }],
  pastAbilitiesSummary: [],
  pastTypesSummary: [],
  weaknesses: [{ typeName: 'ground', multiplier: 2 }],
  resistances: [{ typeName: 'electric', multiplier: 0.5 }],
  immunities: [],
  flavorEntries: [{ version: 'scarlet', versionLabel: 'Scarlet', text: 'Cheeks crackle.' }],
  varieties: [{
    pokemonId: 25,
    slug: 'pikachu',
    label: 'Default',
    isDefault: true,
    homeSpriteUrl: 'https://img/home/25.png',
    fallbackSpriteUrl: 'https://img/25.png',
  }],
  forms: [{
    name: 'pikachu',
    label: 'Default',
    homeSpriteUrl: 'https://img/home/25.png',
    sprites: {
      defaultSprite: 'https://img/25.png',
      shinySprite: 'https://img/shiny/25.png',
      femaleSprite: null,
      shinyFemaleSprite: null,
      artworkDefault: 'https://img/art/25.png',
      artworkShiny: null,
      homeDefault: null,
      homeShiny: null,
      homeFemale: null,
      homeShinyFemale: null,
      showdownDefault: null,
      showdownShiny: null,
      showdownFemale: null,
      showdownShinyFemale: null,
    },
  }],
  evolutionChain: null,
  encounters: [{ areaLabel: 'Viridian Forest', versions: ['Red'] }],
  moves: [{ name: 'thunderbolt', label: 'Thunderbolt', learnMethod: 'level-up', levelLearnedAt: 26, versionGroup: 'scarlet-violet' }],
  sprites: {
    defaultSprite: 'https://img/25.png',
    shinySprite: 'https://img/shiny/25.png',
    femaleSprite: 'https://img/female/25.png',
    shinyFemaleSprite: null,
    artworkDefault: 'https://img/art/25.png',
    artworkShiny: 'https://img/art/shiny/25.png',
    homeDefault: 'https://img/home/25.png',
    homeShiny: null,
    homeFemale: null,
    homeShinyFemale: null,
    showdownDefault: null,
    showdownShiny: null,
    showdownFemale: null,
    showdownShinyFemale: null,
  },
  cries: { latest: 'https://cries/25.ogg', legacy: null },
};

describe('app/PokemonDetailScreen', () => {
  it('shows loader while loading and error fallback on failure', async () => {
    mockUsePokemonDetail.mockReturnValue({
      detail: undefined,
      loading: true,
      error: null,
      reload: jest.fn(),
    });
    const { rerender } = await renderWithProviders(<PokemonDetailScreen />);
    expect(screen.getByLabelText('Loading Pokemon details...')).toBeOnTheScreen();

    const reload = jest.fn();
    mockUsePokemonDetail.mockReturnValue({
      detail: undefined,
      loading: false,
      error: 'Not found',
      reload,
    });
    await rerender(<PokemonDetailScreen />);
    expect(screen.getByText('Not found')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('plays Pokemon cry with expo-audio and navigates back/next', async () => {
    mockUsePokemonDetail.mockReturnValue({
      detail: SAMPLE_DETAIL,
      loading: false,
      error: null,
      reload: jest.fn(),
    });
    await renderWithProviders(<PokemonDetailScreen />);

    expect(screen.getByText('Pikachu')).toBeOnTheScreen();
    expect(screen.getByText('Mouse Pokémon')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Play Pokemon cry' }));
    await waitFor(() => {
      expect(mockAudioPlayer.seekTo).toHaveBeenCalledWith(0);
      expect(mockAudioPlayer.play).toHaveBeenCalledTimes(1);
    });

    await fireEvent.press(screen.getByRole('button', { name: /Next Pokemon/i }));
    expect(mockRouter.setParams).toHaveBeenCalledWith({ id: '26' });

    await fireEvent.press(screen.getByRole('button', { name: 'Back to Pokedex' }));
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });
});
