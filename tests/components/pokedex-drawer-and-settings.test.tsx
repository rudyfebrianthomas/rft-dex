import { fireEvent, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';

const mockUseAuth = jest.fn();
const mockUseLivingDex = jest.fn();

jest.mock('@/context/auth-context', () => ({
  useAuth: () => mockUseAuth(),
}));

jest.mock('@/context/living-dex-context', () => ({
  useLivingDex: () => mockUseLivingDex(),
}));

import { AboutScreen } from '@/components/about-screen';
import { GameDrawer } from '@/components/game-drawer';
import { GamePickerList } from '@/components/game-picker-list';
import { PokedexDrawer } from '@/components/pokedex-drawer';
import { SettingsScreen } from '@/components/settings-screen';
import { DEFAULT_GAME, findGameById } from '@/constants/games';
import { renderWithProviders } from '../helpers/render-with-providers';

describe('components/Drawer, Settings, and GamePicker', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({
      user: { id: 'u1', email: 'rudy@example.com' },
      loading: false,
      signOut: jest.fn(),
    });
    mockUseLivingDex.mockReturnValue({
      syncStatus: 'synced',
      syncError: null,
      syncNow: jest.fn(),
    });
  });

  it('switches sections and calls sign out in PokedexDrawer', async () => {
    const onSelectSection = jest.fn();
    const onClose = jest.fn();
    const signOut = jest.fn();
    mockUseAuth.mockReturnValue({
      user: { id: 'u1', email: 'rudy@example.com' },
      loading: false,
      signOut,
    });

    await renderWithProviders(
      <PokedexDrawer
        open
        activeSection="pokedex"
        onSelectSection={onSelectSection}
        onOpenLogin={jest.fn()}
        onClose={onClose}
      />
    );

    expect(screen.getByText('rudy@example.com')).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('Living Dex'));
    expect(onSelectSection).toHaveBeenCalledWith('boxes');
    expect(onClose).toHaveBeenCalled();

    await fireEvent.press(screen.getByText('About'));
    expect(onSelectSection).toHaveBeenCalledWith('about');

    await fireEvent.press(screen.getByRole('button', { name: /^Log out$/i }));
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it('shows Log In button in PokedexDrawer when logged out', async () => {
    const onOpenLogin = jest.fn();
    mockUseAuth.mockReturnValue({ user: null, loading: false, signOut: jest.fn() });

    await renderWithProviders(
      <PokedexDrawer
        open
        activeSection="pokedex"
        onSelectSection={jest.fn()}
        onOpenLogin={onOpenLogin}
        onClose={jest.fn()}
      />
    );

    await fireEvent.press(screen.getByRole('button', { name: /^Log in$/i }));
    expect(onOpenLogin).toHaveBeenCalledTimes(1);
  });

  it('changes theme mode radio buttons inside SettingsScreen', async () => {
    await renderWithProviders(<SettingsScreen />);
    const darkRadio = screen.getByRole('radio', { name: 'Dark' });
    await fireEvent.press(darkRadio);
    expect(darkRadio).toHaveProp('accessibilityState', { checked: true });
  });

  it('filters out spin-offs when includeSpinOffs is false in GamePickerList', async () => {
    const onSelectGame = jest.fn();
    await renderWithProviders(
      <GamePickerList selectedGame={DEFAULT_GAME} includeSpinOffs={false} onSelectGame={onSelectGame} />
    );
    expect(screen.queryByText('Spin-offs')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Scarlet & Violet, Paldea' }));
    expect(onSelectGame).toHaveBeenCalledWith(findGameById('sv'));
  });

  it('selects game and closes GameDrawer', async () => {
    const onSelectGame = jest.fn();
    const onClose = jest.fn();
    await renderWithProviders(
      <GameDrawer
        open
        selectedGame={DEFAULT_GAME}
        onSelectGame={onSelectGame}
        onClose={onClose}
      />
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Scarlet & Violet, Paldea' }));
    expect(onSelectGame).toHaveBeenCalledWith(findGameById('sv'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders AboutScreen info without Supabase and opens PokeAPI link', async () => {
    const openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce();

    await renderWithProviders(<AboutScreen />);

    expect(screen.getByText('RFT Dex')).toBeOnTheScreen();
    expect(screen.getByText('PokeAPI')).toBeOnTheScreen();
    expect(screen.queryByText(/Supabase/i)).toBeNull();

    await fireEvent.press(
      screen.getByRole('link', {
        name: 'PokeAPI: Pokemon data, stats, moves, encounters, and sprites',
      })
    );
    expect(openUrlSpy).toHaveBeenCalledWith('https://pokeapi.co');
  });
});
