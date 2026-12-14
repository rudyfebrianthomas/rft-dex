import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, View } from 'react-native';

import { SectionDivider } from '@/components/section-divider';
import { ThemedText } from '@/components/themed-text';
import { NATIONAL_DEX_GAME, POKEMON_GAME_GROUPS, SPECTRUM_BANDS } from '@/constants/games';
import type { PokemonGame } from '@/types/pokemon';

const NATIONAL_TEXT_COLOR = NATIONAL_DEX_GAME.sides[0].textColor;

type GameRowButtonProps = {
  game: PokemonGame;
  isSelected: boolean;
  onSelect: (game: PokemonGame) => void;
};

function GameRowButton({ game, isSelected, onSelect }: GameRowButtonProps) {
  const isPaired = game.sides.length === 2;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${game.title}, ${game.region}`}
      accessibilityState={{ selected: isSelected }}
      onPress={() => onSelect(game)}
      className={[
        'cursor-pointer flex-row overflow-hidden rounded-full active:opacity-85',
        !isSelected && 'opacity-80',
      ]
        .filter(Boolean)
        .join(' ')}>
      {game.sides.map((side, index) => {
        const isLeft = index === 0;
        const isRight = index === game.sides.length - 1;

        return (
          <View
            key={side.label}
            style={{
              backgroundColor: side.color,
              borderColor: side.borderColor,
            }}
            className={[
              'min-h-10 flex-1 flex-row items-center justify-center gap-1 border px-2 py-2',
              isLeft && 'rounded-l-full',
              isRight && 'rounded-r-full',
              isPaired && !isLeft && 'border-l-0',
            ]
              .filter(Boolean)
              .join(' ')}>
            {isSelected && isLeft && (
              <MaterialCommunityIcons
                name="check-circle"
                size={14}
                color={side.textColor}
              />
            )}
            <ThemedText
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
              style={{ color: side.textColor }}
              className={[
                'text-center text-[13px] leading-4',
                isSelected ? 'font-bold' : 'font-semibold',
              ].join(' ')}>
              {side.label}
            </ThemedText>
          </View>
        );
      })}
    </Pressable>
  );
}

export type GamePickerListProps = {
  selectedGame: PokemonGame;
  includeSpinOffs?: boolean;
  onSelectGame: (game: PokemonGame) => void;
};

/** Shared grouped game picker with All Pokemon banner and generation split pills. */
export function GamePickerList({
  selectedGame,
  includeSpinOffs = true,
  onSelectGame,
}: GamePickerListProps) {
  const isNationalSelected = selectedGame.id === NATIONAL_DEX_GAME.id;
  const groups = includeSpinOffs
    ? POKEMON_GAME_GROUPS
    : POKEMON_GAME_GROUPS.filter((group) => group.id !== 'spin-offs');

  return (
    <View className="gap-4">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="All Pokemon, National Dex"
        accessibilityState={{ selected: isNationalSelected }}
        onPress={() => onSelectGame(NATIONAL_DEX_GAME)}
        className={[
          'relative min-h-11 cursor-pointer flex-row items-center justify-center gap-2 overflow-hidden rounded-full border border-zinc-400 px-4 py-2.5 active:opacity-85 dark:border-zinc-500',
          !isNationalSelected && 'opacity-80',
        ]
          .filter(Boolean)
          .join(' ')}>
        <View className="absolute inset-0 flex-row">
          {SPECTRUM_BANDS.map((bandColor) => (
            <View
              key={bandColor}
              className="flex-1"
              style={{ backgroundColor: bandColor }}
            />
          ))}
        </View>
        <View className="absolute inset-0 bg-white/30" />

        {isNationalSelected && (
          <MaterialCommunityIcons
            name="check-circle"
            size={16}
            color={NATIONAL_TEXT_COLOR}
          />
        )}
        <ThemedText
          style={{ color: NATIONAL_TEXT_COLOR }}
          className="text-[13px] font-bold tracking-[2px]">
          ALL POKEMON
        </ThemedText>
      </Pressable>

      {groups.map((group) => (
        <View key={group.id} className="gap-2">
          <SectionDivider label={group.label} />

          <View className="gap-2">
            {group.games.map((game) => (
              <GameRowButton
                key={game.id}
                game={game}
                isSelected={selectedGame.id === game.id}
                onSelect={onSelectGame}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
