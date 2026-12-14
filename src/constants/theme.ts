/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#18181B',
    background: '#FAFAFA',
    backgroundElement: '#F4F4F5',
    backgroundSelected: '#FEE2E2',
    textSecondary: '#52525B',
    border: '#E4E4E7',
    accent: '#DC2626',
    accentText: '#B91C1C',
    headerBg: '#DC2626',
    headerBorder: '#B91C1C',
    headerPressed: '#B91C1C',
    onHeader: '#FFFFFF',
    scrim: 'rgba(9, 9, 11, 0.5)',
  },
  dark: {
    text: '#FAFAFA',
    background: '#09090B',
    backgroundElement: '#18181B',
    backgroundSelected: '#3B1115',
    textSecondary: '#A1A1AA',
    border: '#27272A',
    accent: '#EF4444',
    accentText: '#FCA5A5',
    headerBg: '#B91C1C',
    headerBorder: '#7F1D1D',
    headerPressed: '#991B1B',
    onHeader: '#FFFFFF',
    scrim: 'rgba(0, 0, 0, 0.72)',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const MaxContentWidth = 800;
