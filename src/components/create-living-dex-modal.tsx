import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GamePickerList } from '@/components/game-picker-list';
import { ThemedText } from '@/components/themed-text';
import {
  DEFAULT_LIVING_DEX_MODE,
  findDexMode,
  LIVING_DEX_MODES,
} from '@/constants/dex-modes';
import { DEFAULT_GAME } from '@/constants/games';
import { useTheme } from '@/hooks/use-theme';
import type { LivingDexMode, PokemonGame } from '@/types/pokemon';

export type CreateLivingDexModalProps = {
  open: boolean;
  onClose: () => void;
  onCreate: (
    name: string,
    game: PokemonGame,
    dexMode: LivingDexMode,
    isShiny: boolean
  ) => Promise<void>;
};

/** Modal for naming a new Living Dex tracker, choosing mode, shiny variant + game, and saving to Supabase. */
export function CreateLivingDexModal({
  open,
  onClose,
  onCreate,
}: CreateLivingDexModalProps) {
  const [name, setName] = useState('');
  const [selectedGame, setSelectedGame] = useState<PokemonGame>(DEFAULT_GAME);
  const [selectedMode, setSelectedMode] = useState<LivingDexMode>(DEFAULT_LIVING_DEX_MODE);
  const [isShiny, setIsShiny] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const canSubmit = name.trim().length > 0 && !submitting;

  const handleClose = () => {
    if (submitting) {
      return;
    }
    setName('');
    setSelectedGame(DEFAULT_GAME);
    setSelectedMode(DEFAULT_LIVING_DEX_MODE);
    setIsShiny(false);
    setError(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!canSubmit) {
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onCreate(name.trim(), selectedGame, selectedMode, isShiny);
      setName('');
      setSelectedGame(DEFAULT_GAME);
      setSelectedMode(DEFAULT_LIVING_DEX_MODE);
      setIsShiny(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create Living Dex.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return null;
  }

  return (
    <Modal
      transparent
      visible={open}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior="padding"
        className="flex-1 items-center justify-end bg-zinc-950/55 dark:bg-black/75 sm:justify-center sm:p-4">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
          onPress={handleClose}
          className="absolute inset-0"
        />

        <View className="h-[92%] w-full max-w-[540px] flex-col overflow-hidden rounded-t-3xl border border-zinc-200 bg-zinc-50 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 sm:h-[85%] sm:rounded-3xl">
          <View className="flex-row items-center justify-between border-b border-red-700 bg-red-600 px-4 py-3.5 dark:border-red-900 dark:bg-red-700">
            <ThemedText
              accessibilityRole="header"
              themeColor="onHeader"
              className="text-lg font-bold leading-6">
              New Living Dex
            </ThemedText>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              hitSlop={6}
              onPress={handleClose}
              className="size-10 cursor-pointer items-center justify-center rounded-xl active:bg-red-700 dark:active:bg-red-800">
              <MaterialCommunityIcons name="close" size={20} color={theme.onHeader} />
            </Pressable>
          </View>

          <View className="gap-2 border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
            <ThemedText className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              List Name
            </ThemedText>
            <TextInput
              value={name}
              onChangeText={setName}
              onFocus={() => setNameFocused(true)}
              onBlur={() => setNameFocused(false)}
              placeholder={`e.g. My ${selectedGame.title} Dex`}
              placeholderTextColor={theme.textSecondary}
              returnKeyType="done"
              onSubmitEditing={() => void handleSubmit()}
              accessibilityLabel="Living Dex list name"
              className={[
                'rounded-xl border bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 web:outline-none',
                nameFocused
                  ? 'border-red-600 dark:border-red-500'
                  : 'border-zinc-200 dark:border-zinc-700',
              ].join(' ')}
            />
            {error && (
              <View
                accessibilityRole="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 dark:border-red-900/60 dark:bg-[#3B1115]">
                <ThemedText themeColor="accentText" className="text-xs">
                  {error}
                </ThemedText>
              </View>
            )}
          </View>

          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerClassName="gap-5 p-4">
            <View className="gap-2">
              <View className="flex-row items-center justify-between">
                <ThemedText className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Dex Type
                </ThemedText>
                <ThemedText themeColor="textSecondary" className="text-[11px]">
                  Locked after creation
                </ThemedText>
              </View>

              <View className="flex-row flex-wrap -m-1">
                {LIVING_DEX_MODES.map((modeOption) => {
                  const isSelected = selectedMode === modeOption.id;
                  return (
                    <View key={modeOption.id} className="w-1/2 p-1">
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${modeOption.label}, ${modeOption.description}`}
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => setSelectedMode(modeOption.id)}
                        className={[
                          'h-full cursor-pointer gap-1 rounded-2xl border p-3 active:opacity-85',
                          isSelected
                            ? 'border-red-600 bg-red-50 dark:border-red-500 dark:bg-[#3B1115]'
                            : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
                        ].join(' ')}>
                        <View className="flex-row items-center gap-1.5">
                          <MaterialCommunityIcons
                            name={modeOption.icon}
                            size={16}
                            color={isSelected ? theme.accent : theme.textSecondary}
                          />
                          <ThemedText
                            numberOfLines={1}
                            themeColor={isSelected ? 'accentText' : undefined}
                            className="flex-1 text-xs font-bold">
                            {modeOption.label}
                          </ThemedText>
                        </View>
                        <ThemedText
                          themeColor="textSecondary"
                          className="text-[11px] leading-[15px]">
                          {modeOption.description}
                        </ThemedText>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>

            <View className="gap-2">
              <View className="flex-row items-center justify-between">
                <ThemedText className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Sprite Variant
                </ThemedText>
                <ThemedText themeColor="textSecondary" className="text-[11px]">
                  Locked after creation
                </ThemedText>
              </View>

              <View className="flex-row gap-2">
                {(
                  [
                    { shiny: false, label: 'Normal', icon: 'pokeball' as const },
                    { shiny: true, label: 'Shiny', icon: 'shimmer' as const },
                  ] as const
                ).map((variant) => {
                  const selected = isShiny === variant.shiny;
                  return (
                    <Pressable
                      key={variant.label}
                      accessibilityRole="button"
                      accessibilityLabel={`${variant.label} sprite variant`}
                      accessibilityState={{ selected }}
                      onPress={() => setIsShiny(variant.shiny)}
                      className={[
                        'flex-1 cursor-pointer flex-row items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 active:opacity-85',
                        selected
                          ? variant.shiny
                            ? 'border-amber-500 bg-amber-50 dark:border-amber-500 dark:bg-amber-950/40'
                            : 'border-red-600 bg-red-50 dark:border-red-500 dark:bg-[#3B1115]'
                          : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
                      ].join(' ')}>
                      <MaterialCommunityIcons
                        name={variant.icon}
                        size={16}
                        color={
                          selected
                            ? variant.shiny
                              ? '#D97706'
                              : theme.accent
                            : theme.textSecondary
                        }
                      />
                      <ThemedText
                        className={[
                          'text-xs font-bold',
                          selected && variant.shiny
                            ? 'text-amber-700 dark:text-amber-400'
                            : selected
                              ? 'text-red-700 dark:text-red-300'
                              : '',
                        ].join(' ')}>
                        {variant.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <GamePickerList
              selectedGame={selectedGame}
              includeSpinOffs={false}
              onSelectGame={setSelectedGame}
            />
          </ScrollView>

          <View
            className="border-t border-zinc-200 bg-white px-4 pt-3 dark:border-zinc-800 dark:bg-zinc-900"
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create Living Dex"
              accessibilityState={{ disabled: !canSubmit }}
              disabled={!canSubmit}
              onPress={() => void handleSubmit()}
              className={[
                'min-h-12 items-center justify-center rounded-xl px-4 py-3',
                canSubmit
                  ? 'cursor-pointer bg-red-600 active:bg-red-700 dark:bg-red-700 dark:active:bg-red-800'
                  : 'bg-zinc-200 dark:bg-zinc-800',
              ].join(' ')}>
              <ThemedText
                themeColor={canSubmit ? 'onHeader' : 'textSecondary'}
                className="text-sm font-bold">
                {submitting
                  ? 'Creating...'
                  : `Create ${isShiny ? 'Shiny ' : ''}${findDexMode(selectedMode).shortLabel} (${selectedGame.initials})`}
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
