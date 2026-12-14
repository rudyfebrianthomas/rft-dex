import { fireEvent, screen } from '@testing-library/react-native';

const mockUsePokedex = jest.fn();
jest.mock('@/hooks/use-pokedex', () => ({
  usePokedex: (...args: unknown[]) => mockUsePokedex(...args),
}));

import { PokedexGrid } from '@/components/pokedex-grid';
import { NATIONAL_DEX_GAME, findGameById } from '@/constants/games';
import { mockRouter } from '../setup';
import { renderWithProviders } from '../helpers/render-with-providers';

describe('components/PokedexGrid', () => {
  it('shows PokeballLoader while fetching', async () => {
    mockUsePokedex.mockReturnValue({ pokemon: [], loading: true, error: null, reload: jest.fn() });
    await renderWithProviders(<PokedexGrid game={NATIONAL_DEX_GAME} searchQuery="" />);
    expect(screen.getByLabelText('Loading All Pokemon...')).toBeOnTheScreen();
  });

  it('shows error state and retries on press', async () => {
    const reload = jest.fn();
    mockUsePokedex.mockReturnValue({
      pokemon: [],
      loading: false,
      error: 'Network offline',
      reload,
    });
    await renderWithProviders(<PokedexGrid game={findGameById('sv')} searchQuery="" />);
    expect(screen.getByText('Network offline')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Retry loading Pokedex' }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('renders generation sections, filters by search query, and navigates to Pokemon detail', async () => {
    mockUsePokedex.mockReturnValue({
      pokemon: [
        {
          speciesId: 1,
          dexNumber: '#0001',
          name: 'Bulbasaur',
          spriteUrl: 'https://img/1.png',
          types: ['grass', 'poison'],
        },
        {
          speciesId: 152,
          dexNumber: '#0152',
          name: 'Chikorita',
          spriteUrl: 'https://img/152.png',
          types: ['grass'],
        },
      ],
      loading: false,
      error: null,
      reload: jest.fn(),
    });

    const { rerender } = await renderWithProviders(
      <PokedexGrid game={NATIONAL_DEX_GAME} searchQuery="" />
    );
    expect(screen.getByText('Generation I')).toBeOnTheScreen();
    expect(screen.getByText('Generation II')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: /#0001 Bulbasaur/i }));
    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/pokemon/[id]',
      params: { id: '1' },
    });

    await rerender(<PokedexGrid game={NATIONAL_DEX_GAME} searchQuery="chiko" />);
    expect(screen.queryByText('Bulbasaur')).toBeNull();
    expect(screen.getByText('Chikorita')).toBeOnTheScreen();

    await rerender(<PokedexGrid game={NATIONAL_DEX_GAME} searchQuery="missingno" />);
    expect(screen.getByText(/No Pokemon match “missingno”\./i)).toBeOnTheScreen();
  });
});
