import { Text, type TextProps } from 'react-native';

import { type ThemeColor } from '@/constants/theme';

const TYPE_CLASSES = {
  small: 'text-sm leading-5 font-medium',
  smallBold: 'text-sm leading-5 font-bold',
  default: 'text-base leading-6 font-medium',
  title: 'text-5xl leading-[52px] font-semibold',
  subtitle: 'text-[32px] leading-[44px] font-semibold',
  link: 'text-sm leading-[30px]',
  linkPrimary: 'text-sm leading-[30px] text-[#3c87f7]',
  code: 'text-xs font-mono font-medium android:font-bold',
} as const;

const COLOR_CLASSES: Partial<Record<ThemeColor, string>> = {
  text: 'text-zinc-900 dark:text-zinc-50',
  textSecondary: 'text-zinc-500 dark:text-zinc-400',
  accent: 'text-red-600 dark:text-red-500',
  accentText: 'text-red-700 dark:text-red-300',
  onHeader: 'text-white',
};

export type ThemedTextProps = TextProps & {
  type?: keyof typeof TYPE_CLASSES;
  themeColor?: ThemeColor;
};

export function ThemedText({
  className,
  type,
  themeColor = 'text',
  ...rest
}: ThemedTextProps) {
  const colorClass = type === 'linkPrimary' ? '' : (COLOR_CLASSES[themeColor] ?? COLOR_CLASSES.text);
  const typeClass = type ? TYPE_CLASSES[type] : className ? '' : TYPE_CLASSES.default;

  return (
    <Text
      className={[colorClass, typeClass, className].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
