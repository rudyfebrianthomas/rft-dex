import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { PokemonBoxChunk } from '@/types/app';

export type BoxPickerModalProps = {
  open: boolean;
  boxes: readonly PokemonBoxChunk[];
  activeBoxIndex: number;
  caughtSet: ReadonlySet<string>;
  onClose: () => void;
  onSelectBox: (index: number) => void;
};

/** Modal grid for jumping straight to any Living Dex box on mobile. */
export function BoxPickerModal({
  open,
  boxes,
  activeBoxIndex,
  caughtSet,
  onClose,
  onSelectBox,
}: BoxPickerModalProps) {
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
      onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-zinc-950/55 p-4 dark:bg-black/75">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close box selector"
          onPress={onClose}
          className="absolute inset-0"
        />

        <View className="max-h-[75%] w-full max-w-[420px] overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
          <View className="flex-row items-center justify-between border-b border-red-700 bg-red-600 px-4 py-3.5 dark:border-red-900 dark:bg-red-700">
            <View className="flex-row items-center gap-2">
              <MaterialCommunityIcons name="view-grid-outline" size={20} color={theme.onHeader} />
              <ThemedText
                accessibilityRole="header"
                themeColor="onHeader"
                className="text-base font-bold leading-5">
                Select Box
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              onPress={onClose}
              className="size-8 cursor-pointer items-center justify-center rounded-lg active:bg-red-700 dark:active:bg-red-800">
              <MaterialCommunityIcons name="close" size={20} color={theme.onHeader} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="p-3">
            <View className="flex-row flex-wrap">
              {boxes.map((box, index) => {
                const caughtInBox = box.entries.reduce(
                  (count, entry) => (caughtSet.has(entry.slotKey) ? count + 1 : count),
                  0
                );
                const isSelected = index === activeBoxIndex;
                const isComplete = box.entries.length > 0 && caughtInBox === box.entries.length;

                return (
                  <View key={box.boxNumber} className="w-1/3 p-1">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Box ${box.boxNumber}, ${box.rangeLabel}, ${caughtInBox} of ${box.entries.length} caught`}
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => onSelectBox(index)}
                      className={[
                        'cursor-pointer items-center gap-0.5 rounded-xl border px-2 py-2.5 active:opacity-80',
                        isSelected
                          ? 'border-red-600 bg-red-50 dark:border-red-500 dark:bg-[#3B1115]'
                          : isComplete
                            ? 'border-emerald-500/70 bg-emerald-500/15 dark:border-emerald-400/60 dark:bg-emerald-500/20'
                            : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
                      ].join(' ')}>
                      <ThemedText
                        themeColor={isSelected ? 'accentText' : undefined}
                        className="text-xs font-bold">
                        Box {box.boxNumber}
                      </ThemedText>
                      <ThemedText
                        numberOfLines={1}
                        themeColor="textSecondary"
                        className="text-[10px] tabular-nums">
                        {box.rangeLabel}
                      </ThemedText>
                      <ThemedText
                        themeColor={isSelected ? 'accentText' : 'textSecondary'}
                        className="text-[10px] font-semibold tabular-nums">
                        {caughtInBox}/{box.entries.length}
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
  );
}
