import { View, type ViewProps } from 'react-native';

import { type ThemeColor } from '@/constants/theme';

const BG_CLASSES: Partial<Record<ThemeColor, string>> = {
  background: 'bg-zinc-50 dark:bg-zinc-950',
  backgroundElement: 'bg-zinc-100 dark:bg-zinc-900',
  backgroundSelected: 'bg-red-100 dark:bg-[#3B1115]',
  headerBg: 'bg-red-600 dark:bg-red-700',
};

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ThemeColor;
};

export function ThemedView({ className, type = 'background', ...otherProps }: ThemedViewProps) {
  const bgClass = BG_CLASSES[type] ?? BG_CLASSES.background;

  return <View className={[bgClass, className].filter(Boolean).join(' ')} {...otherProps} />;
}
