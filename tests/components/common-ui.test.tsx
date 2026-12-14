import { fireEvent, screen } from '@testing-library/react-native';

import { ConfirmDeleteModal } from '@/components/confirm-delete-modal';
import { GamePillBadge } from '@/components/game-pill-badge';
import { PokeballLoader } from '@/components/pokeball-loader';
import { PokemonTypeIcons } from '@/components/pokemon-type-icons';
import { SectionDivider } from '@/components/section-divider';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { NATIONAL_DEX_GAME, findGameById } from '@/constants/games';
import { renderWithProviders } from '../helpers/render-with-providers';

describe('components/common UI', () => {
  it('renders PokeballLoader with accessible label', async () => {
    await renderWithProviders(<PokeballLoader label="Loading Kanto..." />);
    expect(screen.getByLabelText('Loading Kanto...')).toBeOnTheScreen();
    expect(screen.getByText('Loading Kanto...')).toBeOnTheScreen();
  });

  it('renders PokemonTypeIcons labels and handles empty types', async () => {
    const { rerender } = await renderWithProviders(<PokemonTypeIcons types={['electric', 'steel']} />);
    expect(screen.getByLabelText('Electric')).toBeOnTheScreen();
    expect(screen.getByLabelText('Steel')).toBeOnTheScreen();

    await rerender(<PokemonTypeIcons types={[]} />);
    expect(screen.queryByLabelText('Electric')).toBeNull();
  });

  it('renders GamePillBadge for national, paired, and single games', async () => {
    const { rerender } = await renderWithProviders(<GamePillBadge game={NATIONAL_DEX_GAME} />);
    expect(screen.getByText('ALL')).toBeOnTheScreen();

    await rerender(<GamePillBadge game={findGameById('sv')} />);
    expect(screen.getByText('S')).toBeOnTheScreen();
    expect(screen.getByText('V')).toBeOnTheScreen();

    await rerender(<GamePillBadge game={findGameById('la')} />);
    expect(screen.getByText('LA')).toBeOnTheScreen();
  });

  it('renders SectionDivider, ThemedText, and ThemedView cleanly', async () => {
    await renderWithProviders(
      <ThemedView>
        <SectionDivider label="Generation I" />
        <ThemedText type="smallBold">Bulbasaur</ThemedText>
      </ThemedView>
    );
    expect(screen.getByText('Generation I')).toBeOnTheScreen();
    expect(screen.getByText('Bulbasaur')).toBeOnTheScreen();
  });

  it('handles ConfirmDeleteModal open/closed state and actions', async () => {
    const onCancel = jest.fn();
    const onConfirm = jest.fn();

    const { rerender } = await renderWithProviders(
      <ConfirmDeleteModal
        open={false}
        title="Delete?"
        message="Remove tracker"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    );
    expect(screen.queryByText('Delete?')).toBeNull();

    await rerender(
      <ConfirmDeleteModal
        open
        title="Delete?"
        message="Remove tracker"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
