import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { type ReactNode, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { POKEMON_TYPE_CONFIG } from '@/constants/pokemon-types';
import { useTheme } from '@/hooks/use-theme';
import type { SelectorOption } from '@/types/app';
import type { PokemonTypeName } from '@/types/pokemon';

export type { SelectorOption } from '@/types/app';

/** Dropdown-style trigger button + modal grid for picking from many options without horizontal swiping. */
export function OptionSelector({
  title,
  options,
  selectedValue,
  onSelect,
}: {
  title: string;
  options: readonly SelectorOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  const activeOption = options.find((opt) => opt.value === selectedValue) ?? options[0];

  if (!activeOption) {
    return null;
  }

  if (options.length <= 1) {
    return (
      <View className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
        <ThemedText themeColor="textSecondary" className="text-xs font-bold">
          {activeOption.label}
        </ThemedText>
      </View>
    );
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}, selected ${activeOption.label}`}
        onPress={() => setOpen(true)}
        className="cursor-pointer flex-row items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 active:opacity-80 dark:border-zinc-700 dark:bg-zinc-900">
        <ThemedText themeColor="accentText" className="text-xs font-bold">
          {activeOption.label}
        </ThemedText>
        <MaterialCommunityIcons name="chevron-down" size={15} color={theme.accentText} />
      </Pressable>

      <Modal
        transparent
        visible={open}
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setOpen(false)}>
        <View className="flex-1 items-center justify-center bg-zinc-950/55 p-4 dark:bg-black/75">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Close ${title}`}
            onPress={() => setOpen(false)}
            className="absolute inset-0"
          />

          <View className="max-h-[75%] w-full max-w-[420px] overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <View className="flex-row items-center justify-between border-b border-red-700 bg-red-600 px-4 py-3.5 dark:border-red-900 dark:bg-red-700">
              <ThemedText
                accessibilityRole="header"
                themeColor="onHeader"
                className="flex-1 text-base font-bold leading-5">
                {title}
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                hitSlop={8}
                onPress={() => setOpen(false)}
                className="size-8 cursor-pointer items-center justify-center rounded-lg active:bg-red-700 dark:active:bg-red-800">
                <MaterialCommunityIcons name="close" size={20} color={theme.onHeader} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="p-3">
              <View className="flex-row flex-wrap -m-1">
                {options.map((opt) => {
                  const isSelected = opt.value === activeOption.value;
                  return (
                    <View key={opt.value} className="w-1/2 p-1">
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => {
                          onSelect(opt.value);
                          setOpen(false);
                        }}
                        className={[
                          'cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 active:opacity-80',
                          isSelected
                            ? 'border-red-600 bg-red-50 dark:border-red-500 dark:bg-[#3B1115]'
                            : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
                        ].join(' ')}>
                        <ThemedText
                          numberOfLines={1}
                          themeColor={isSelected ? 'accentText' : undefined}
                          className="text-xs font-bold">
                          {opt.label}
                        </ThemedText>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

/** Shared white/dark rounded section card used across Pokemon Detail views. */
export function DetailSectionCard({
  title,
  right,
  children,
}: {
  title: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View className="gap-3 rounded-2xl border border-zinc-300 bg-white/95 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/95">
      <View className="flex-row items-center justify-between gap-2">
        <ThemedText className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
          {title}
        </ThemedText>
        {right}
      </View>
      {children}
    </View>
  );
}

/** Colored pill badge displaying a Pokemon type icon, label, and optional multiplier suffix. */
export function TypeChip({
  typeName,
  suffix,
}: {
  typeName: PokemonTypeName;
  suffix?: string;
}) {
  const config = POKEMON_TYPE_CONFIG[typeName];
  return (
    <View
      style={{ backgroundColor: config.color }}
      className="flex-row items-center gap-1.5 rounded-full px-2.5 py-1">
      <MaterialCommunityIcons name={config.icon} size={13} color={config.iconColor} />
      <ThemedText
        style={{ color: config.iconColor }}
        className="text-xs font-bold leading-4">
        {config.label}
        {suffix ? ` ${suffix}` : ''}
      </ThemedText>
    </View>
  );
}

/** Responsive 2/3-column key-value stat tile grid. */
export function InfoStatGrid({
  items,
}: {
  items: readonly { label: string; value: string }[];
}) {
  return (
    <View className="flex-row flex-wrap -m-1">
      {items.map((item) => (
        <View key={item.label} className="w-1/2 p-1 sm:w-1/3">
          <View className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950/60">
            <ThemedText themeColor="textSecondary" className="text-[11px] font-medium">
              {item.label}
            </ThemedText>
            <ThemedText numberOfLines={2} className="mt-0.5 text-xs font-bold leading-4">
              {item.value}
            </ThemedText>
          </View>
        </View>
      ))}
    </View>
  );
}
