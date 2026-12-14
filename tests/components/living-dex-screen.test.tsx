import { fireEvent, screen, waitFor } from '@testing-library/react-native';

const mockUseAuth = jest.fn();
const mockUseLivingDex = jest.fn();
const mockUseLivingDexEntries = jest.fn();

jest.mock('@/context/auth-context', () => ({
  useAuth: () => mockUseAuth(),
}));

jest.mock('@/context/living-dex-context', () => ({
  useLivingDex: () => mockUseLivingDex(),
}));

jest.mock('@/hooks/use-living-dex-entries', () => ({
  useLivingDexEntries: (...args: unknown[]) => mockUseLivingDexEntries(...args),
}));

import { LivingDexScreen } from '@/components/living-dex-screen';
import type { LivingDexTracker } from '@/types/pokemon';
import { renderWithProviders } from '../helpers/render-with-providers';

const SAMPLE_TRACKERS: LivingDexTracker[] = [
  {
    id: 't1',
    name: 'Kanto Boxes',
    gameId: 'rb',
    dexMode: 'living',
    isShiny: true,
    isPinned: true,
    sortOrder: 0,
    caughtSlotKeys: ['1'],
    createdAt: 1000,
  },
  {
    id: 't2',
    name: 'Paldea Dex',
    gameId: 'sv',
    dexMode: 'living-form',
    isShiny: false,
    isPinned: false,
    sortOrder: 1,
    caughtSlotKeys: [],
    createdAt: 2000,
  },
];

describe('components/LivingDexScreen', () => {
  const deleteTracker = jest.fn().mockResolvedValue(undefined);
  const renameTracker = jest.fn().mockResolvedValue(undefined);
  const togglePinTracker = jest.fn().mockResolvedValue(undefined);
  const moveTrackerOrder = jest.fn().mockResolvedValue(undefined);
  const syncNow = jest.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    mockUseLivingDexEntries.mockReturnValue({
      entries: [
        { speciesId: 1, dexNumber: '#0001', name: 'Bulbasaur', spriteUrl: '', types: [], slotKey: '1' },
        { speciesId: 4, dexNumber: '#0004', name: 'Charmander', spriteUrl: '', types: [], slotKey: '4' },
      ],
      loading: false,
      error: null,
      reload: jest.fn(),
    });
    mockUseAuth.mockReturnValue({ user: { id: 'u1', email: 'me@example.com' }, loading: false });
    mockUseLivingDex.mockReturnValue({
      trackers: SAMPLE_TRACKERS,
      syncStatus: 'synced',
      syncError: null,
      deleteTracker,
      renameTracker,
      togglePinTracker,
      moveTrackerOrder,
      syncNow,
    });
  });

  it('requires login before showing or creating Living Dex trackers', async () => {
    const onOpenLogin = jest.fn();
    mockUseAuth.mockReturnValue({ user: null, loading: false });
    mockUseLivingDex.mockReturnValue({
      trackers: [],
      syncStatus: 'idle',
      syncError: null,
      deleteTracker,
      renameTracker,
      togglePinTracker,
      moveTrackerOrder,
      syncNow,
    });

    await renderWithProviders(
      <LivingDexScreen
        onOpenCreate={jest.fn()}
        onOpenLogin={onOpenLogin}
        onSelectTracker={jest.fn()}
      />
    );

    expect(screen.getByText('Log in required')).toBeOnTheScreen();
    await fireEvent.press(screen.getAllByRole('button', { name: 'Log In' })[0]);
    expect(onOpenLogin).toHaveBeenCalledTimes(1);
  });

  it('renders trackers with Shiny badge, progress, pin, rename, and delete confirmation', async () => {
    const onSelectTracker = jest.fn();
    await renderWithProviders(
      <LivingDexScreen
        onOpenCreate={jest.fn()}
        onOpenLogin={jest.fn()}
        onSelectTracker={onSelectTracker}
      />
    );

    expect(screen.getByText('Kanto Boxes')).toBeOnTheScreen();
    expect(screen.getByText('Shiny')).toBeOnTheScreen();
    expect(screen.getAllByText('1 / 2 (50%)')[0]).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: /^Kanto Boxes,/i }));
    expect(onSelectTracker).toHaveBeenCalledWith(SAMPLE_TRACKERS[0]);

    // Pin toggle
    await fireEvent.press(screen.getByRole('button', { name: 'Pin Paldea Dex' }));
    expect(togglePinTracker).toHaveBeenCalledWith('t2');

    // Rename modal flow
    await fireEvent.press(screen.getByRole('button', { name: 'Rename Kanto Boxes' }));
    await fireEvent.changeText(screen.getByLabelText('New Living Dex name'), 'Kanto Shinies');
    await fireEvent.press(screen.getByRole('button', { name: 'Save name' }));
    await waitFor(() => {
      expect(renameTracker).toHaveBeenCalledWith('t1', 'Kanto Shinies');
    });

    // Delete confirmation flow
    await fireEvent.press(screen.getByRole('button', { name: 'Delete Paldea Dex' }));
    expect(screen.getByText('Delete Living Dex?')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => {
      expect(deleteTracker).toHaveBeenCalledWith('t2');
    });
  });
});
