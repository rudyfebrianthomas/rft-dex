import { fireEvent, screen } from '@testing-library/react-native';

import { PokedexHeader } from '@/components/pokedex-header';
import { findGameById } from '@/constants/games';
import { renderWithProviders } from '../helpers/render-with-providers';

describe('components/PokedexHeader', () => {
  it('renders title, subtitle, menu button, and game selector on pokedex mode', async () => {
    const onMenuPress = jest.fn();
    const onGamePress = jest.fn();
    const sv = findGameById('sv');

    await renderWithProviders(
      <PokedexHeader
        title="Pokedex"
        subtitle={sv.title}
        rightMode="game"
        selectedGame={sv}
        onMenuPress={onMenuPress}
        onGamePress={onGamePress}
      />
    );

    expect(screen.getByText('Pokedex')).toBeOnTheScreen();
    expect(screen.getByText('Scarlet & Violet')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Open menu' }));
    expect(onMenuPress).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole('button', { name: /Select Pokemon game/i }));
    expect(onGamePress).toHaveBeenCalledTimes(1);
  });

  it('renders add button when rightMode is add and hides action when none', async () => {
    const onAddPress = jest.fn();
    const sv = findGameById('sv');

    const { rerender } = await renderWithProviders(
      <PokedexHeader
        title="Living Dex"
        rightMode="add"
        selectedGame={sv}
        onMenuPress={jest.fn()}
        onGamePress={jest.fn()}
        onAddPress={onAddPress}
      />
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Create Living Dex' }));
    expect(onAddPress).toHaveBeenCalledTimes(1);

    await rerender(
      <PokedexHeader
        title="Settings"
        rightMode="none"
        selectedGame={sv}
        onMenuPress={jest.fn()}
        onGamePress={jest.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: 'Create Living Dex' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Select Pokemon game/i })).toBeNull();
  });
});
