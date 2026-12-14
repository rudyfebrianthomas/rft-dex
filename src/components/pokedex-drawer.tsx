import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';
import { Pressable, View } from 'react-native';

import { SlideDrawer } from '@/components/slide-drawer';
import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/context/auth-context';
import { useLivingDex } from '@/context/living-dex-context';
import { useTheme } from '@/hooks/use-theme';
import type { DrawerSection, MaterialIconName } from '@/types/app';

const BrandIconImage = cssInterop(Image, { className: 'style' });

export type { DrawerSection } from '@/types/app';

type DrawerItemConfig = {
  id: DrawerSection;
  label: string;
  description: string;
  icon: MaterialIconName;
};

const DRAWER_ITEMS: readonly DrawerItemConfig[] = [
  {
    id: 'pokedex',
    label: 'Pokedex',
    description: 'Browse Pokemon by game',
    icon: 'pokeball',
  },
  {
    id: 'boxes',
    label: 'Living Dex',
    description: 'Track boxes by game',
    icon: 'inbox-multiple',
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Theme & app preferences',
    icon: 'cog',
  },
  {
    id: 'about',
    label: 'About',
    description: 'App info & credits',
    icon: 'information-outline',
  },
];

export type PokedexDrawerProps = {
  open: boolean;
  activeSection: DrawerSection;
  onSelectSection: (section: DrawerSection) => void;
  onOpenLogin: () => void;
  onClose: () => void;
};

/** Left-to-right navigation drawer with RFT Dex header, routes, and login status. */
export function PokedexDrawer({
  open,
  activeSection,
  onSelectSection,
  onOpenLogin,
  onClose,
}: PokedexDrawerProps) {
  const theme = useTheme();
  const { user, loading: authLoading, signOut } = useAuth();
  const { syncStatus, syncError, syncNow } = useLivingDex();

  return (
    <SlideDrawer
      open={open}
      side="left"
      title="RFT Dex"
      closeLabel="Close menu"
      onClose={onClose}
      headerLeading={
        <BrandIconImage
          source={require('@/assets/icon.webp')}
          contentFit="cover"
          accessible={false}
          className="size-9 rounded-xl"
        />
      }>
      <View className="flex-1 justify-between p-3">
        <View className="gap-2">
          {DRAWER_ITEMS.map((item) => {
            const isSelected = activeSection === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: isSelected }}
                onPress={() => {
                  onSelectSection(item.id);
                  onClose();
                }}
                className={[
                  'min-h-14 cursor-pointer flex-row items-center gap-3 overflow-hidden rounded-xl border py-2.5 pr-4 active:bg-zinc-100 dark:active:bg-zinc-900 active:opacity-90',
                  isSelected
                    ? 'border-red-200 bg-red-50 dark:border-red-900/80 dark:bg-[#3B1115]'
                    : 'border-transparent',
                ].join(' ')}>
                <View
                  className={[
                    'w-1 self-stretch',
                    isSelected ? 'bg-red-600 dark:bg-red-500' : 'bg-transparent',
                  ].join(' ')}
                />
                <MaterialCommunityIcons
                  name={item.icon}
                  size={22}
                  color={isSelected ? theme.accentText : theme.textSecondary}
                />
                <View className="flex-1 gap-0.5">
                  <ThemedText
                    themeColor={isSelected ? 'accentText' : 'text'}
                    className="text-[15px] font-semibold leading-5">
                    {item.label}
                  </ThemedText>
                  <ThemedText
                    themeColor="textSecondary"
                    className="text-xs font-normal leading-4">
                    {item.description}
                  </ThemedText>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View className="gap-2.5 rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
          <View className="flex-row items-center gap-2.5">
            <MaterialCommunityIcons
              name={user ? 'account-circle-outline' : 'account-off-outline'}
              size={22}
              color={user ? theme.accent : theme.textSecondary}
            />
            <View className="flex-1">
              <ThemedText numberOfLines={1} className="text-[13px] font-bold leading-4">
                {authLoading ? 'Checking account...' : user ? 'Logged in' : 'Not logged in'}
              </ThemedText>
              <ThemedText numberOfLines={1} themeColor="textSecondary" className="text-xs leading-4">
                {user
                  ? user.email
                  : 'Sign in to sync Living Dex'}
              </ThemedText>
            </View>
          </View>

          {user && (
            <View className="flex-row items-center gap-1.5">
              <MaterialCommunityIcons
                name={syncStatus === 'error' ? 'cloud-off-outline' : 'cloud-check-outline'}
                size={14}
                color={syncStatus === 'error' ? theme.accent : theme.textSecondary}
              />
              <ThemedText numberOfLines={1} themeColor="textSecondary" className="flex-1 text-[11px]">
                {syncStatus === 'syncing'
                  ? 'Syncing...'
                  : syncStatus === 'error'
                    ? syncError ?? 'Sync error'
                    : 'Cloud sync active'}
              </ThemedText>
            </View>
          )}

          {user ? (
            <View className="flex-row gap-2">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Sync now"
                disabled={syncStatus === 'syncing'}
                onPress={() => void syncNow()}
                className="min-h-10 flex-1 cursor-pointer flex-row items-center justify-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-2 active:opacity-80 dark:border-zinc-700 dark:bg-zinc-950">
                <MaterialCommunityIcons name="sync" size={16} color={theme.text} />
                <ThemedText className="text-xs font-semibold">Sync</ThemedText>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Log out"
                onPress={() => void signOut()}
                className="min-h-10 flex-1 cursor-pointer flex-row items-center justify-center gap-1 rounded-xl bg-red-600 px-2.5 py-2 active:bg-red-700 dark:bg-red-700">
                <MaterialCommunityIcons name="logout" size={16} color={theme.onHeader} />
                <ThemedText themeColor="onHeader" className="text-xs font-bold">
                  Log Out
                </ThemedText>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Log in"
              onPress={() => {
                onClose();
                onOpenLogin();
              }}
              className="min-h-10 cursor-pointer flex-row items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 active:bg-red-700 dark:bg-red-700">
              <MaterialCommunityIcons name="login" size={16} color={theme.onHeader} />
              <ThemedText themeColor="onHeader" className="text-xs font-bold">
                Log In
              </ThemedText>
            </Pressable>
          )}
        </View>
      </View>
    </SlideDrawer>
  );
}
