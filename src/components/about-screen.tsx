import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const BrandIconImage = cssInterop(Image, { className: 'style' });

const POKEAPI_URL = 'https://pokeapi.co';

/** Centered About screen with large app icon, title, purpose, and PokeAPI credit. */
export function AboutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="flex-grow justify-center gap-8 px-6 py-8"
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 32) }}>
      <View className="items-center gap-4">
        <View className="rounded-[28px] border border-zinc-200 bg-white p-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <BrandIconImage
            source={require('@/assets/icon.webp')}
            contentFit="cover"
            accessible={false}
            className="size-32 rounded-3xl"
          />
        </View>

        <View className="items-center gap-2">
          <ThemedText className="text-center text-3xl font-extrabold leading-9 tracking-tight">
            RFT Dex
          </ThemedText>
          <View className="h-1 w-12 rounded-full bg-red-600 dark:bg-red-500" />
        </View>

        <ThemedText
          themeColor="textSecondary"
          className="max-w-lg text-center text-base leading-6">
          A cross-platform Pokedex and Living Dex box tracker used to browse Pokemon by game,
          inspect stats, moves, evolutions, and encounters, and organize caught PC boxes.
        </ThemedText>
      </View>

      <View className="mx-auto w-full max-w-lg gap-2.5">
        <ThemedText
          themeColor="textSecondary"
          className="px-1 text-xs font-bold uppercase tracking-wider">
          API Used
        </ThemedText>

        <Pressable
          accessibilityRole="link"
          accessibilityLabel="PokeAPI: Pokemon data, stats, moves, encounters, and sprites"
          onPress={() => void Linking.openURL(POKEAPI_URL)}
          className="cursor-pointer flex-row items-center gap-4 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm active:opacity-80 dark:border-zinc-800 dark:bg-zinc-900">
          <View className="size-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-[#3B1115]">
            <MaterialCommunityIcons
              name="database-outline"
              size={26}
              color={theme.accentText}
            />
          </View>
          <View className="flex-1 gap-1">
            <View className="flex-row items-center gap-2">
              <ThemedText className="text-lg font-bold leading-6">PokeAPI</ThemedText>
              <ThemedText themeColor="accentText" className="text-xs font-semibold">
                pokeapi.co
              </ThemedText>
            </View>
            <ThemedText themeColor="textSecondary" className="text-sm leading-5">
              Provides all Pokemon species, stats, types, abilities, moves, encounters,
              evolutions, and sprites.
            </ThemedText>
          </View>
          <MaterialCommunityIcons name="open-in-new" size={20} color={theme.textSecondary} />
        </Pressable>
      </View>
    </ScrollView>
  );
}
