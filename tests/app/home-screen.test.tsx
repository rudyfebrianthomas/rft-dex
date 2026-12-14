import { fireEvent, screen } from '@testing-library/react-native';

const mockUseAuth = jest.fn();
const mockUseLivingDex = jest.fn();
const mockUsePokedex = jest.fn();

jest.mock('@/context/auth-context', () => ({
  useAuth: () => mockUseAuth(),
}));

jest.mock('@/context/living-dex-context', () => ({
  useLivingDex: () => mockUseLivingDex(),
}));

jest.mock('@/hooks/use-pokedex', () => ({
  usePokedex: (...args: unknown[]) => mockUsePokedex(...args),
}));

jest.mock('@/hooks/use-living-dex-entries', () => ({
  useLivingDexEntries: () => ({ entries: [], loading: false, error: null, reload: jest.fn() }),
}));

import HomeScreen from '@/app/index';
import { renderWithProviders } from '../helpers/render-with-providers';

describe('app/HomeScreen', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({
      user: { id: 'u1', email: 'me@example.com' },
      loading: false,
      configured: true,
      signIn: jest.fn(),
      signOut: jest.fn(),
    });
    mockUseLivingDex.mockReturnValue({
      trackers: [],
      syncStatus: 'synced',
      syncError: null,
      createTracker: jest.fn(),
      deleteTracker: jest.fn(),
      renameTracker: jest.fn(),
      togglePinTracker: jest.fn(),
      moveTrackerOrder: jest.fn(),
      syncNow: jest.fn(),
    });
    mockUsePokedex.mockReturnValue({
      pokemon: [],
      loading: false,
      error: null,
      reload: jest.fn(),
    });
  });

  it('updates search placeholder by game and navigates across drawer sections', async () => {
    await renderWithProviders(<HomeScreen />);

    expect(screen.getByPlaceholderText(/Search All Pokemon by name or #/i)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Open menu' }));
    await fireEvent.press(screen.getByText('Settings'));
    expect(screen.getByText('Appearance')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Open menu' }));
    await fireEvent.press(screen.getByText('Living Dex'));
    expect(screen.getByText('No Living Dex yet')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Open menu' }));
    await fireEvent.press(screen.getByText('About'));
    expect(screen.getByText('APIs Used')).toBeOnTheScreen();
  });
});
