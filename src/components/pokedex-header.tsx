import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SymbolView } from 'expo-symbols';
import { type ReactNode } from 'react';
import { Pressable, type PressableProps, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { PokemonGame } from '@/types/pokemon';

const ICON_SIZE = 22;
const PRESS_SPRING = { damping: 18, stiffness: 320 } as const;

type HeaderButtonProps = {
  accessibilityLabel: string;
  accessibilityState?: PressableProps['accessibilityState'];
  onPress: () => void;
  className?: string;
  children: ReactNode;
};

function HeaderButton({
  accessibilityLabel,
  accessibilityState,
  onPress,
  className,
  children,
}: HeaderButtonProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!reducedMotion) {
      scale.set(withSpring(0.92, PRESS_SPRING));
    }
  };

  const handlePressOut = () => {
    if (!reducedMotion) {
      scale.set(withSpring(1, PRESS_SPRING));
    }
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={accessibilityState}
        hitSlop={6}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className={[
          'h-10 min-w-10 android:h-11 android:min-w-11 cursor-pointer items-center justify-center active:opacity-85',
          className,
        ]
          .filter(Boolean)
          .join(' ')}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

export type PokedexHeaderProps = {
  title?: string;
  subtitle?: string;
  rightMode?: 'game' | 'add' | 'none';
  menuOpen?: boolean;
  gameDrawerOpen?: boolean;
  selectedGame: PokemonGame;
  onMenuPress: () => void;
  onGamePress: () => void;
  onAddPress?: () => void;
};

/** Pokedex-red top bar with burger menu on left, Pokedex lens + title/subtitle centered, and game/add action on right. */
export function PokedexHeader({
  title = 'Pokedex',
  subtitle,
  rightMode = 'game',
  menuOpen = false,
  gameDrawerOpen = false,
  selectedGame,
  onMenuPress,
  onGamePress,
  onAddPress,
}: PokedexHeaderProps) {
  const theme = useTheme();

  return (
    <View className="flex-row items-center justify-between gap-2 px-3 py-2.5">
      <View className="flex-1 items-start">
        <HeaderButton
          accessibilityLabel={menuOpen ? 'Close menu' : 'Open menu'}
          accessibilityState={{ expanded: menuOpen }}
          onPress={onMenuPress}
          className={[
            'rounded-xl border active:bg-red-700 dark:active:bg-red-800',
            menuOpen
              ? 'border-white/60 bg-white/25'
              : 'border-white/25 bg-white/15',
          ].join(' ')}>
          <SymbolView
            name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }}
            size={ICON_SIZE}
            weight="medium"
            tintColor={theme.onHeader}
          />
        </HeaderButton>
      </View>

      <View className="max-w-[58%] items-center justify-center px-1">
        <View className="flex-row items-center gap-1.5">
          <View className="h-2.5 w-2.5 rounded-full border border-white/90 bg-sky-300 shadow-sm" />
          <ThemedText
            numberOfLines={1}
            accessibilityRole="header"
            themeColor="onHeader"
            className="text-center text-lg font-extrabold leading-5 tracking-wide">
            {title}
          </ThemedText>
        </View>
        {subtitle && (
          <ThemedText
            numberOfLines={1}
            themeColor="onHeader"
            className="mt-0.5 text-center text-[11px] font-medium leading-3 opacity-85">
            {subtitle}
          </ThemedText>
        )}
      </View>

      <View className="flex-1 items-end">
        {rightMode === 'game' && (
          <HeaderButton
            accessibilityLabel={`Select Pokemon game, current ${selectedGame.title}`}
            accessibilityState={{ expanded: gameDrawerOpen }}
            onPress={onGamePress}
            className="flex-row gap-1 rounded-xl border border-white/30 bg-white/15 px-2.5 active:bg-red-700 dark:active:bg-red-800">
            <ThemedText
              numberOfLines={1}
              themeColor="onHeader"
              className="text-xs font-extrabold leading-4 tracking-tight">
              {selectedGame.initials}
            </ThemedText>
            <MaterialCommunityIcons name="chevron-down" size={14} color={theme.onHeader} />
          </HeaderButton>
        )}
        {rightMode === 'add' && (
          <HeaderButton
            accessibilityLabel="Create Living Dex"
            onPress={() => onAddPress?.()}
            className="rounded-xl border border-white/25 bg-white/15 active:bg-red-700 dark:active:bg-red-800">
            <MaterialCommunityIcons name="plus" size={22} color={theme.onHeader} />
          </HeaderButton>
        )}
      </View>
    </View>
  );
}
