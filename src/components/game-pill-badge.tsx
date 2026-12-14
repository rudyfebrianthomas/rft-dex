import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { NATIONAL_DEX_GAME, SPECTRUM_BANDS } from '@/constants/games';
import type { PokemonGame } from '@/types/pokemon';

function splitInitials(initials: string): readonly [string, string] {
  const midpoint = Math.ceil(initials.length / 2);
  return [initials.slice(0, midpoint), initials.slice(midpoint)];
}

export type GamePillBadgeProps = {
  game: PokemonGame;
  borderClassName?: string;
  className?: string;
};

/** Single compact pill showing split game colors and readable per-side initials. */
export function GamePillBadge({
  game,
  borderClassName = 'border-white/60',
  className,
}: GamePillBadgeProps) {
  const isNational = game.id === NATIONAL_DEX_GAME.id;
  const rightSide = game.sides.length === 2 ? game.sides[1] : null;
  const [leftText, rightText] = rightSide ? splitInitials(game.initials) : [game.initials, ''];

  return (
    <View
      className={[
        'relative h-9 min-w-[52px] flex-row items-center overflow-hidden rounded-full border',
        borderClassName,
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
      {isNational ? (
        <>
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
          <View className="flex-1 items-center justify-center px-3">
            <ThemedText
              numberOfLines={1}
              style={{ color: game.sides[0].textColor }}
              className="text-xs font-extrabold leading-4 tracking-tight">
              {game.initials}
            </ThemedText>
          </View>
        </>
      ) : rightSide ? (
        <>
          <View
            className="h-full flex-1 items-end justify-center pl-2.5 pr-[1px]"
            style={{ backgroundColor: game.sides[0].color }}>
            <ThemedText
              numberOfLines={1}
              style={{ color: game.sides[0].textColor }}
              className="text-xs font-extrabold leading-4 tracking-tight">
              {leftText}
            </ThemedText>
          </View>
          <View
            className="h-full flex-1 items-start justify-center pl-[1px] pr-2.5"
            style={{ backgroundColor: rightSide.color }}>
            <ThemedText
              numberOfLines={1}
              style={{ color: rightSide.textColor }}
              className="text-xs font-extrabold leading-4 tracking-tight">
              {rightText}
            </ThemedText>
          </View>
        </>
      ) : (
        <View
          className="h-full flex-1 items-center justify-center px-3"
          style={{ backgroundColor: game.sides[0].color }}>
          <ThemedText
            numberOfLines={1}
            style={{ color: game.sides[0].textColor }}
            className="text-xs font-extrabold leading-4 tracking-tight">
            {game.initials}
          </ThemedText>
        </View>
      )}
    </View>
  );
}
