import { ScrollView } from 'react-native';

import { GamePickerList } from '@/components/game-picker-list';
import { SlideDrawer } from '@/components/slide-drawer';
import type { PokemonGame } from '@/types/pokemon';

export type GameDrawerProps = {
  open: boolean;
  selectedGame: PokemonGame;
  onSelectGame: (game: PokemonGame) => void;
  onClose: () => void;
};

/** Right-to-left game version drawer grouped by generation with unified pair selection. */
export function GameDrawer({
  open,
  selectedGame,
  onSelectGame,
  onClose,
}: GameDrawerProps) {
  const handleSelect = (game: PokemonGame) => {
    onSelectGame(game);
    onClose();
  };

  return (
    <SlideDrawer
      open={open}
      side="right"
      title="Select game version"
      closeLabel="Close game menu"
      onClose={onClose}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="p-3 pb-6">
        <GamePickerList selectedGame={selectedGame} onSelectGame={handleSelect} />
      </ScrollView>
    </SlideDrawer>
  );
}
