import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmDeleteModal } from '@/components/confirm-delete-modal';
import { PokeballLoader } from '@/components/pokeball-loader';
import { RenameTrackerModal } from '@/components/rename-tracker-modal';
import { ThemedText } from '@/components/themed-text';
import { TrackerListCard } from '@/components/tracker-list-card';
import { useAuth } from '@/context/auth-context';
import { useLivingDex } from '@/context/living-dex-context';
import { useTheme } from '@/hooks/use-theme';
import type { LivingDexTracker } from '@/types/pokemon';

export type LivingDexScreenProps = {
  onOpenCreate: () => void;
  onOpenLogin: () => void;
  onSelectTracker: (tracker: LivingDexTracker) => void;
};

/** Living Dex list overview requiring sign-in before creating or syncing box trackers. */
export function LivingDexScreen({
  onOpenCreate,
  onOpenLogin,
  onSelectTracker,
}: LivingDexScreenProps) {
  const { user, loading: authLoading } = useAuth();
  const {
    trackers,
    syncStatus,
    syncError,
    deleteTracker,
    renameTracker,
    togglePinTracker,
    moveTrackerOrder,
    syncNow,
  } = useLivingDex();
  const [trackerToDelete, setTrackerToDelete] = useState<LivingDexTracker | null>(null);
  const [trackerToRename, setTrackerToRename] = useState<LivingDexTracker | null>(null);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const handleConfirmDelete = async () => {
    if (!trackerToDelete) {
      return;
    }
    const targetId = trackerToDelete.id;
    setTrackerToDelete(null);
    await deleteTracker(targetId);
  };

  if (authLoading || (user && syncStatus === 'syncing' && trackers.length === 0)) {
    return <PokeballLoader label={authLoading ? 'Checking account...' : 'Loading Living Dex...'} />;
  }

  if (!user) {
    return (
      <View className="flex-1 justify-between">
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-full max-w-[360px] items-center gap-3 rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <View className="size-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-[#3B1115]">
              <MaterialCommunityIcons name="lock-outline" size={28} color={theme.accent} />
            </View>
            <ThemedText className="text-center text-lg font-bold">
              Log in required
            </ThemedText>
            <ThemedText
              type="small"
              themeColor="textSecondary"
              className="text-center">
              Sign in with your account first to create and sync your Living Dex boxes.
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Log In"
              onPress={onOpenLogin}
              className="mt-1 hidden min-h-11 w-full cursor-pointer flex-row items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 active:bg-red-700 dark:bg-red-700 dark:active:bg-red-800 sm:flex">
              <MaterialCommunityIcons name="login" size={18} color={theme.onHeader} />
              <ThemedText themeColor="onHeader" className="text-sm font-bold">
                Log In
              </ThemedText>
            </Pressable>
          </View>
        </View>

        <View
          className="border-t border-zinc-200 bg-white px-4 pt-3 dark:border-zinc-800 dark:bg-zinc-900 sm:hidden"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log In"
            onPress={onOpenLogin}
            className="min-h-12 w-full cursor-pointer flex-row items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-3 active:bg-red-700 dark:bg-red-700 dark:active:bg-red-800">
            <MaterialCommunityIcons name="login" size={18} color={theme.onHeader} />
            <ThemedText themeColor="onHeader" className="text-sm font-bold">
              Log In
            </ThemedText>
          </Pressable>
        </View>
      </View>
    );
  }

  const syncBanner = (
    <View className="flex-row items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
      <View className="flex-1 flex-row items-center gap-2">
        <MaterialCommunityIcons
          name={syncStatus === 'error' ? 'cloud-off-outline' : 'cloud-check-outline'}
          size={18}
          color={syncStatus === 'error' ? theme.accent : theme.textSecondary}
        />
        <ThemedText numberOfLines={1} themeColor="textSecondary" className="flex-1 text-xs">
          {syncStatus === 'syncing'
            ? 'Syncing...'
            : syncStatus === 'error'
              ? syncError ?? 'Cloud sync failed'
              : `Synced · ${user.email}`}
        </ThemedText>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sync now"
        hitSlop={6}
        onPress={() => void syncNow()}
        className="cursor-pointer rounded-lg px-2 py-1 active:bg-zinc-100 dark:active:bg-zinc-800">
        <ThemedText themeColor="accentText" className="text-xs font-bold">
          Sync
        </ThemedText>
      </Pressable>
    </View>
  );

  return (
    <View className="flex-1">
      {trackers.length === 0 ? (
        <View className="flex-1 justify-between">
          <View className="px-4 pt-3">{syncBanner}</View>

          <View className="flex-1 items-center justify-center px-6">
            <View className="w-full max-w-[360px] items-center gap-3 rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <View className="size-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-[#3B1115]">
                <MaterialCommunityIcons name="inbox-multiple" size={28} color={theme.accent} />
              </View>
              <ThemedText className="text-center text-lg font-bold">
                No Living Dex yet
              </ThemedText>
              <ThemedText
                type="small"
                themeColor="textSecondary"
                className="text-center">
                Create a tracker by game and dex type (Living, Living Form, Final Form, or Final + Form) to sync your PC boxes.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Create Living Dex"
                onPress={onOpenCreate}
                className="mt-1 hidden min-h-11 w-full cursor-pointer flex-row items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 active:bg-red-700 dark:bg-red-700 dark:active:bg-red-800 sm:flex">
                <MaterialCommunityIcons name="plus" size={18} color={theme.onHeader} />
                <ThemedText themeColor="onHeader" className="text-sm font-bold">
                  Create Living Dex
                </ThemedText>
              </Pressable>
            </View>
          </View>

          <View
            className="border-t border-zinc-200 bg-white px-4 pt-3 dark:border-zinc-800 dark:bg-zinc-900 sm:hidden"
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create Living Dex"
              onPress={onOpenCreate}
              className="min-h-12 w-full cursor-pointer flex-row items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-3 active:bg-red-700 dark:bg-red-700 dark:active:bg-red-800">
              <MaterialCommunityIcons name="plus" size={18} color={theme.onHeader} />
              <ThemedText themeColor="onHeader" className="text-sm font-bold">
                Create Living Dex
              </ThemedText>
            </Pressable>
          </View>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="gap-3 p-4"
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}>
          {syncBanner}

          <View className="flex-row items-center gap-1.5 px-1">
            <MaterialCommunityIcons name="information-outline" size={14} color={theme.textSecondary} />
            <ThemedText themeColor="textSecondary" className="flex-1 text-xs leading-4">
              Dex type is fixed per list. Create a new Living Dex to track another mode.
            </ThemedText>
          </View>

          {trackers.map((tracker, index) => {
            const prevSamePin = index > 0 && trackers[index - 1].isPinned === tracker.isPinned;
            const nextSamePin =
              index < trackers.length - 1 && trackers[index + 1].isPinned === tracker.isPinned;
            return (
              <TrackerListCard
                key={tracker.id}
                tracker={tracker}
                canMoveUp={prevSamePin}
                canMoveDown={nextSamePin}
                onSelect={onSelectTracker}
                onTogglePin={(id) => void togglePinTracker(id)}
                onMove={(id, direction) => void moveTrackerOrder(id, direction)}
                onRequestRename={setTrackerToRename}
                onRequestDelete={setTrackerToDelete}
              />
            );
          })}
        </ScrollView>
      )}

      <RenameTrackerModal
        tracker={trackerToRename}
        onCancel={() => setTrackerToRename(null)}
        onSave={renameTracker}
      />

      <ConfirmDeleteModal
        open={trackerToDelete !== null}
        title="Delete Living Dex?"
        message={
          trackerToDelete
            ? `Delete "${trackerToDelete.name}"? This removes its boxes and caught progress across your synced devices.`
            : ''
        }
        onCancel={() => setTrackerToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </View>
  );
}
