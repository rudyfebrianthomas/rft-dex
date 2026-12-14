import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

export type SectionDividerProps = {
  label: string;
  className?: string;
  labelClassName?: string;
};

/** Centered section label flanked by hairline dividers. */
export function SectionDivider({ label, className, labelClassName }: SectionDividerProps) {
  return (
    <View className={['flex-row items-center gap-2 px-1', className].filter(Boolean).join(' ')}>
      <View className="h-[1px] flex-1 bg-zinc-200 dark:bg-zinc-800" />
      <ThemedText
        themeColor="textSecondary"
        className={labelClassName ?? 'text-xs font-medium'}>
        {label}
      </ThemedText>
      <View className="h-[1px] flex-1 bg-zinc-200 dark:bg-zinc-800" />
    </View>
  );
}
