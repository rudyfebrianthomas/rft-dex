import { SymbolView } from 'expo-symbols';
import { type ReactNode, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const ENTER_DURATION_MS = 240;
const EXIT_DURATION_MS = 190;

export type SlideDrawerProps = {
  open: boolean;
  side: 'left' | 'right';
  title: string;
  closeLabel: string;
  headerLeading?: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

/** Shared left-to-right or right-to-left animated Modal drawer with Pokedex-red header. */
export function SlideDrawer({
  open,
  side,
  title,
  closeLabel,
  headerLeading,
  onClose,
  children,
}: SlideDrawerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { width: windowWidth } = useWindowDimensions();
  const [rendered, setRendered] = useState(open);
  const progress = useSharedValue(open ? 1 : 0);

  if (open && !rendered) {
    setRendered(true);
  }

  const drawerWidth = Math.min(310, Math.round(windowWidth * 0.82));
  const hiddenOffset = side === 'left' ? -drawerWidth : drawerWidth;

  useEffect(() => {
    if (open) {
      progress.set(
        withTiming(1, {
          duration: reducedMotion ? 0 : ENTER_DURATION_MS,
          easing: Easing.out(Easing.cubic),
        })
      );
      return;
    }

    if (!rendered) {
      return;
    }

    progress.set(
      withTiming(
        0,
        {
          duration: reducedMotion ? 0 : EXIT_DURATION_MS,
          easing: Easing.in(Easing.cubic),
        },
        (finished) => {
          'worklet';
          if (finished) {
            scheduleOnRN(setRendered, false);
          }
        }
      )
    );
  }, [open, progress, reducedMotion, rendered]);

  const scrimAnimatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const drawerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(progress.value, [0, 1], [hiddenOffset, 0]) }],
  }));

  if (!rendered) {
    return null;
  }

  return (
    <Modal
      transparent
      visible={rendered}
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View className={`flex-1 flex-row ${side === 'right' ? 'justify-end' : 'justify-start'}`}>
        <Animated.View style={[StyleSheet.absoluteFill, scrimAnimatedStyle]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
            onPress={onClose}
            className="flex-1 bg-zinc-950/50 dark:bg-black/70"
          />
        </Animated.View>

        <Animated.View
          style={[{ width: drawerWidth, height: '100%' }, drawerAnimatedStyle]}>
          <View
            className={[
              'flex-1 bg-zinc-50 shadow-xl dark:bg-zinc-950',
              side === 'left'
                ? 'border-r border-zinc-200 dark:border-zinc-800'
                : 'border-l border-zinc-200 dark:border-zinc-800',
            ].join(' ')}
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            <View
              className="flex-row items-center justify-between border-b border-red-700 bg-red-600 px-4 pb-4 dark:border-red-900 dark:bg-red-700"
              style={{ paddingTop: Math.max(insets.top, 16) + 8 }}>
              <View className="flex-1 flex-row items-center gap-2.5">
                {headerLeading}
                <View className="flex-1">
                  <ThemedText
                    accessibilityRole="header"
                    themeColor="onHeader"
                    className="text-xl font-bold leading-6 tracking-wide">
                    {title}
                  </ThemedText>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={closeLabel}
                hitSlop={6}
                onPress={onClose}
                className="size-11 android:size-12 cursor-pointer items-center justify-center rounded-xl active:bg-red-700 dark:active:bg-red-800 active:opacity-90">
                <SymbolView
                  name={{ ios: 'xmark', android: 'close', web: 'close' }}
                  size={20}
                  weight="medium"
                  tintColor={theme.onHeader}
                />
              </Pressable>
            </View>

            {children}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
