import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Modal, Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export type ConfirmDeleteModalProps = {
  open: boolean;
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Themed confirmation modal for destructive actions such as deleting a Living Dex list. */
export function ConfirmDeleteModal({
  open,
  title,
  message,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const theme = useTheme();

  if (!open) {
    return null;
  }

  return (
    <Modal
      transparent
      visible={open}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}>
      <View className="flex-1 items-center justify-center bg-zinc-950/55 p-4 dark:bg-black/75">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel delete"
          onPress={onCancel}
          className="absolute inset-0"
        />

        <View className="w-full max-w-[380px] overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
          <View className="flex-row items-center gap-2.5 border-b border-red-700 bg-red-600 px-4 py-3.5 dark:border-red-900 dark:bg-red-700">
            <MaterialCommunityIcons name="alert-circle-outline" size={20} color={theme.onHeader} />
            <ThemedText
              accessibilityRole="header"
              themeColor="onHeader"
              className="flex-1 text-base font-bold leading-5">
              {title}
            </ThemedText>
          </View>

          <View className="gap-4 p-4">
            <ThemedText type="small" themeColor="textSecondary">
              {message}
            </ThemedText>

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
                accessibilityLabel="Delete"
                onPress={onConfirm}
                className="min-h-11 flex-1 cursor-pointer flex-row items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 active:bg-red-700 dark:bg-red-700">
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={17}
                  color={theme.onHeader}
                />
                <ThemedText themeColor="onHeader" className="text-sm font-bold">
                  Delete
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
