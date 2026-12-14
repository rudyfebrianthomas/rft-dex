import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { type ThemeMode, useThemePreference } from '@/context/theme-context';
import { useTheme } from '@/hooks/use-theme';

type ThemeIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type ThemeOption = {
  id: ThemeMode;
  label: string;
  icon: ThemeIconName;
};

const THEME_OPTIONS: readonly ThemeOption[] = [
  {
    id: 'system',
    label: 'System Default',
    icon: 'cellphone-cog',
  },
  {
    id: 'light',
    label: 'Light',
    icon: 'weather-sunny',
  },
  {
    id: 'dark',
    label: 'Dark',
    icon: 'weather-night',
  },
];

/** App settings screen for choosing Light, Dark, or System Default theme. */
export function SettingsScreen() {
  const { themeMode, systemTheme, setThemeMode } = useThemePreference();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const systemLabel = systemTheme === 'dark' ? 'Dark' : 'Light';

  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="gap-4 p-4"
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}>
      <View className="gap-2">
        <ThemedText
          themeColor="textSecondary"
          className="px-1 text-xs font-bold uppercase tracking-wider">
          Appearance
        </ThemedText>

        <View className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <View className="flex-row items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
            <View className="flex-row items-center gap-2.5">
              <MaterialCommunityIcons
                name="theme-light-dark"
                size={20}
                color={theme.accentText}
              />
              <ThemedText className="text-[15px] font-semibold leading-5">Theme</ThemedText>
            </View>
            <ThemedText themeColor="textSecondary" className="text-xs font-medium">
              {themeMode === 'system'
                ? `System (${systemLabel})`
                : themeMode === 'dark'
                  ? 'Dark'
                  : 'Light'}
            </ThemedText>
          </View>

          <View accessibilityRole="radiogroup" accessibilityLabel="Theme preference">
            {THEME_OPTIONS.map((option, index) => {
              const isSelected = themeMode === option.id;
              const description =
                option.id === 'system'
                  ? `Follow device or browser setting (currently ${systemLabel})`
                  : option.id === 'light'
                    ? 'Always use light appearance'
                    : 'Always use dark appearance';

              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="radio"
                  accessibilityLabel={option.label}
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => setThemeMode(option.id)}
                  className={[
                    'min-h-14 cursor-pointer flex-row items-center gap-3 px-4 py-3 active:opacity-85',
                    index > 0 && 'border-t border-zinc-200 dark:border-zinc-800',
                    isSelected && 'bg-red-50 dark:bg-[#3B1115]',
                  ]
                    .filter(Boolean)
                    .join(' ')}>
                  <MaterialCommunityIcons
                    name={option.icon}
                    size={22}
                    color={isSelected ? theme.accentText : theme.textSecondary}
                  />
                  <View className="flex-1 gap-0.5">
                    <ThemedText
                      themeColor={isSelected ? 'accentText' : 'text'}
                      className="text-[15px] font-semibold leading-5">
                      {option.label}
                    </ThemedText>
                    <ThemedText themeColor="textSecondary" className="text-xs leading-4">
                      {description}
                    </ThemedText>
                  </View>
                  {isSelected && (
                    <MaterialCommunityIcons
                      name="check-circle"
                      size={20}
                      color={theme.accent}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
