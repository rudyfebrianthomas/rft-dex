import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { LivingDexTracker } from '@/types/pokemon';

export type RenameTrackerModalProps = {
  tracker: LivingDexTracker | null;
  onCancel: () => void;
  onSave: (trackerId: string, newName: string) => Promise<void>;
};

function RenameTrackerModalContent({
  tracker,
  onCancel,
  onSave,
}: {
  tracker: LivingDexTracker;
  onCancel: () => void;
  onSave: (trackerId: string, newName: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState(tracker.name);
  const [focused, setFocused] = useState(false);
  const [saving, setSaving] = useState(false);
  const theme = useTheme();

  const trimmed = draft.trim();
  const canSave = trimmed.length > 0 && !saving;

  const handleSave = async () => {
    if (!canSave) {
      return;
    }
    setSaving(true);
    try {
      await onSave(tracker.id, trimmed);
      onCancel();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      transparent
      visible={Boolean(tracker)}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior="padding"
        className="flex-1 items-center justify-center bg-zinc-950/55 p-4 dark:bg-black/75">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel rename"
          onPress={onCancel}
          className="absolute inset-0"
        />

        <View className="w-full max-w-[380px] overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
          <View className="flex-row items-center gap-2.5 border-b border-red-700 bg-red-600 px-4 py-3.5 dark:border-red-900 dark:bg-red-700">
            <MaterialCommunityIcons name="pencil-outline" size={20} color={theme.onHeader} />
            <ThemedText
              accessibilityRole="header"
              themeColor="onHeader"
              className="flex-1 text-base font-bold leading-5">
              Rename Living Dex
            </ThemedText>
          </View>

          <View className="gap-4 p-4">
            <TextInput
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Living Dex name"
              placeholderTextColor={theme.textSecondary}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={() => void handleSave()}
              accessibilityLabel="New Living Dex name"
              className={[
                'rounded-xl border bg-white px-3 py-2.5 text-sm text-zinc-900 dark:bg-zinc-900 dark:text-zinc-50 web:outline-none',
                focused ? 'border-red-600 dark:border-red-500' : 'border-zinc-200 dark:border-zinc-700',
              ].join(' ')}
            />

            <View className="flex-row gap-2.5">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                onPress={onCancel}
                className="min-h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 py-2.5 active:opacity-80 dark:border-zinc-700 dark:bg-zinc-900">
                <ThemedText className="text-sm font-semibold">Cancel</ThemedText>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Save name"
                disabled={!canSave}
                onPress={() => void handleSave()}
                className={[
                  'min-h-11 flex-1 items-center justify-center rounded-xl px-4 py-2.5',
                  canSave
                    ? 'cursor-pointer bg-red-600 active:bg-red-700 dark:bg-red-700'
                    : 'bg-zinc-200 dark:bg-zinc-800',
                ].join(' ')}>
                <ThemedText
                  themeColor={canSave ? 'onHeader' : 'textSecondary'}
                  className="text-sm font-bold">
                  {saving ? 'Saving...' : 'Save'}
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Themed modal for renaming an existing Living Dex tracker. */
export function RenameTrackerModal({ tracker, onCancel, onSave }: RenameTrackerModalProps) {
  if (!tracker) {
    return null;
  }
  return (
    <RenameTrackerModalContent
      key={tracker.id}
      tracker={tracker}
      onCancel={onCancel}
      onSave={onSave}
    />
  );
}
