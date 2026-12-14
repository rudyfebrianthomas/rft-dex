import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';
import { Linking, Pressable, ScrollView, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { MaterialIconName } from '@/types/app';

const BrandIconImage = cssInterop(Image, { className: 'style' });

type AboutItem = {
  label: string;
  value: string;
  icon: MaterialIconName;
  url?: string;
};

const ABOUT_ITEMS: readonly AboutItem[] = [
  {
    label: 'Developer',
    value: 'Rudy Febrian Thomas',
    icon: 'account-outline',
  },
  {
    label: 'Pokemon Data',
    value: 'PokeAPI v2',
    icon: 'database-outline',
    url: 'https://pokeapi.co',
  },
  {
    label: 'Cloud Sync',
    value: 'Supabase',
    icon: 'cloud-outline',
    url: 'https://supabase.com',
  },
  {
    label: 'Source Code',
    value: 'GitHub',
    icon: 'github',
    url: 'https://github.com/rudyfebrianthomas/rft-dex',
  },
  {
    label: 'License',
    value: 'MIT License',
    icon: 'scale-balance',
  },
];

/** App info, credits, and external links screen. */
export function AboutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="gap-4 p-4"
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}>
      <View className="flex-row items-center gap-3.5 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <BrandIconImage
          source={require('@/assets/icon.webp')}
          contentFit="cover"
          accessible={false}
          className="size-14 rounded-2xl"
        />
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center gap-2">
            <ThemedText className="text-lg font-bold leading-6">RFT Dex</ThemedText>
            <View className="rounded-full bg-red-50 px-2 py-0.5 dark:bg-[#3B1115]">
              <ThemedText themeColor="accentText" className="text-[11px] font-bold">
                v{version}
              </ThemedText>
            </View>
          </View>
          <ThemedText themeColor="textSecondary" className="text-xs leading-4">
            Cross-platform Pokemon Pokedex and cloud-synced Living Dex box tracker.
          </ThemedText>
        </View>
      </View>

      <View className="gap-2">
        <ThemedText
          themeColor="textSecondary"
          className="px-1 text-xs font-bold uppercase tracking-wider">
          Details
        </ThemedText>

        <View className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          {ABOUT_ITEMS.map((item, index) => {
            const rowClassName = [
              'min-h-14 flex-row items-center gap-3 px-4 py-3',
              index > 0 && 'border-t border-zinc-200 dark:border-zinc-800',
              item.url && 'cursor-pointer active:opacity-80',
            ]
              .filter(Boolean)
              .join(' ');

            const content = (
              <>
                <MaterialCommunityIcons
                  name={item.icon}
                  size={20}
                  color={item.url ? theme.accentText : theme.textSecondary}
                />
                <View className="flex-1 gap-0.5">
                  <ThemedText className="text-[15px] font-semibold leading-5">
                    {item.label}
                  </ThemedText>
                  <ThemedText themeColor="textSecondary" className="text-xs leading-4">
                    {item.value}
                  </ThemedText>
                </View>
                {item.url && (
                  <MaterialCommunityIcons
                    name="open-in-new"
                    size={16}
                    color={theme.textSecondary}
                  />
                )}
              </>
            );

            if (item.url) {
              const targetUrl = item.url;
              return (
                <Pressable
                  key={item.label}
                  accessibilityRole="link"
                  accessibilityLabel={`${item.label}: ${item.value}`}
                  onPress={() => void Linking.openURL(targetUrl)}
                  className={rowClassName}>
                  {content}
                </Pressable>
              );
            }

            return (
              <View key={item.label} className={rowClassName}>
                {content}
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}
