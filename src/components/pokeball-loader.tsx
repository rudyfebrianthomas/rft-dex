import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const SPIN_DURATION_MS = 900;

export type PokeballLoaderProps = {
  label?: string;
  size?: number;
};

/** Spinning Pokeball loading indicator respecting reduced-motion preferences. */
export function PokeballLoader({ label = 'Loading...', size = 44 }: PokeballLoaderProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(rotation);
      rotation.set(0);
      return;
    }

    rotation.set(0);
    rotation.set(
      withRepeat(
        withTiming(360, {
          duration: SPIN_DURATION_MS,
          easing: Easing.linear,
        }),
        -1,
        false
      )
    );

    return () => cancelAnimation(rotation);
  }, [reducedMotion, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View
      className="flex-1 items-center justify-center gap-3 px-6"
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityLiveRegion="polite">
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            alignItems: 'center',
            justifyContent: 'center',
          },
          animatedStyle,
        ]}>
        <MaterialCommunityIcons name="pokeball" size={size} color={theme.accent} />
      </Animated.View>
      {label && (
        <ThemedText type="small" themeColor="textSecondary">
          {label}
        </ThemedText>
      )}
    </View>
  );
}
