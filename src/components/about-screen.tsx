import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { MaterialIconName } from '@/types/app';

const BrandIconImage = cssInterop(Image, { className: 'style' });

type ApiItem = {
  name: string;
  description: string;
  icon: MaterialIconName;
  url: string;
};

const API_ITEMS: readonly ApiItem[] = [
  {
    name: 'PokeAPI',
    description: 'Pokemon data, stats, moves, encounters, and sprites',
    icon: 'database-outline',
    url: 'https://pokeapi.co',
  },
  {
    name: 'Supabase',
    description: 'Authentication and cloud Living Dex box sync',
    icon: 'cloud-outline',
    url: 'https://supabase.com',
  },
];

/** Centered About screen with app icon, title, purpose, and APIs used. */
export function AboutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="flex-grow justify-center gap-6 p-4"
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}>
      <View className="items-center gap-3 px-2">
        <BrandIconImage
          source={require('@/assets/icon.webp')}
          contentFit="cover"
          accessible={false}
          className="size-24 rounded-3xl"
        />
        <ThemedText className="text-center text-2xl font-bold leading-8">
          RFT Dex
        </ThemedText>
        <ThemedText
          themeColor="textSecondary"
          className="max-w-md text-center text-sm leading-5">
          A cross-platform Pokedex and Living Dex box tracker used to browse Pokemon by game,
          inspect stats and evolutions, and track caught PC boxes.
        </ThemedText>
      </View>

      <View className="gap-2">
        <ThemedText
          themeColor="textSecondary"
          className="px-1 text-xs font-bold uppercase tracking-wider">
          APIs Used
        </ThemedText>

        <View className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          {API_ITEMS.map((item, index) => (
            <Pressable
              key={item.name}
              accessibilityRole="link"
              accessibilityLabel={`${item.name}: ${item.description}`}
              onPress={() => void Linking.openURL(item.url)}
              className={[
                'min-h-14 cursor-pointer flex-row items-center gap-3 px-4 py-3 active:opacity-80',
                index > 0 && 'border-t border-zinc-200 dark:border-zinc-800',
              ]
                .filter(Boolean)
                .join(' ')}>
              <MaterialCommunityIcons name={item.icon} size={20} color={theme.accentText} />
              <View className="flex-1 gap-0.5">
                <ThemedText className="text-[15px] font-semibold leading-5">
                  {item.name}
                </ThemedText>
                <ThemedText themeColor="textSecondary" className="text-xs leading-4">
                  {item.description}
                </ThemedText>
              </View>
              <MaterialCommunityIcons name="open-in-new" size={16} color={theme.textSecondary} />
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
