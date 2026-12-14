import { fireEvent, screen } from '@testing-library/react-native';

const mockUseLivingDex = jest.fn();
const mockUseLivingDexEntries = jest.fn();

jest.mock('@/context/living-dex-context', () => ({
  useLivingDex: () => mockUseLivingDex(),
}));

jest.mock('@/hooks/use-living-dex-entries', () => ({
  useLivingDexEntries: (...args: unknown[]) => mockUseLivingDexEntries(...args),
}));

import { LivingDexBoxes } from '@/components/living-dex-boxes';
import type { LivingDexSlotEntry, LivingDexTracker } from '@/types/pokemon';
import { renderWithProviders } from '../helpers/render-with-providers';

function makeEntries(count: number): LivingDexSlotEntry[] {
  return Array.from({ length: count }, (_, i) => ({
    speciesId: i + 1,
    dexNumber: `#${String(i + 1).padStart(4, '0')}`,
    name: `Mon ${i + 1}`,
    spriteUrl: `https://img/${i + 1}.png`,
    types: [],
    slotKey: String(i + 1),
  }));
}

describe('components/LivingDexBoxes', () => {
  const toggleCaught = jest.fn();
  const setSlotKeysCaughtBatch = jest.fn();

  beforeEach(() => {
    mockUseLivingDex.mockReturnValue({
      toggleCaught,
      setSlotKeysCaughtBatch,
    });
  });

  it('chunks Gen 1/2 games into 20-slot boxes, toggles single and whole box catches, and opens box picker', async () => {
    mockUseLivingDexEntries.mockReturnValue({
      entries: makeEntries(25),
      loading: false,
      error: null,
      reload: jest.fn(),
    });

    const tracker: LivingDexTracker = {
      id: 't1',
      name: 'Red Box',
      gameId: 'rb',
      dexMode: 'living',
      isShiny: true,
      isPinned: false,
      sortOrder: 0,
      caughtSlotKeys: ['1'],
      createdAt: 1000,
    };

    await renderWithProviders(<LivingDexBoxes tracker={tracker} />);

    expect(screen.getByText('Shiny')).toBeOnTheScreen();
    expect(screen.getByText('Red & Blue · 2 boxes')).toBeOnTheScreen();
    expect(screen.getByText('1 / 25 caught')).toBeOnTheScreen();

    // Tap individual slot to toggle caught
    await fireEvent.press(screen.getByRole('button', { name: '#0002 Mon 2, not caught' }));
    expect(toggleCaught).toHaveBeenCalledWith('t1', '2');

    // Mark all in Box 1
    await fireEvent.press(screen.getByRole('button', { name: 'Mark all Pokemon in Box 1 as caught' }));
    expect(setSlotKeysCaughtBatch).toHaveBeenCalledWith(
      't1',
      Array.from({ length: 20 }, (_, i) => String(i + 1)),
      true
    );

    // Jump modal
    await fireEvent.press(screen.getByRole('button', { name: 'Select box to jump to' }));
    expect(screen.getByText('Select Box')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /Box 2,/i }));
    expect(screen.getByText('Box 2 of 2')).toBeOnTheScreen();
  });

  it('shows error state with retry button when entries fail to load', async () => {
    const reload = jest.fn();
    mockUseLivingDexEntries.mockReturnValue({
      entries: [],
      loading: false,
      error: 'PokeAPI timeout',
      reload,
    });

    await renderWithProviders(
      <LivingDexBoxes
        tracker={{
          id: 't2',
          name: 'SV Boxes',
          gameId: 'sv',
          dexMode: 'living',
          isShiny: false,
          isPinned: false,
          sortOrder: 0,
          caughtSlotKeys: [],
          createdAt: 1000,
        }}
      />
    );

    expect(screen.getByText('PokeAPI timeout')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Retry loading boxes' }));
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
