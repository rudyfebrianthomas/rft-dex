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

import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';

export type LoginModalProps = {
  open: boolean;
  onClose: () => void;
};

/** Email and password sign-in modal with keyboard avoidance on iOS and Android. */
export function LoginModal({ open, onClose }: LoginModalProps) {
  const { configured, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const handleClose = () => {
    setPassword('');
    setError(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const result = await signIn(email, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setPassword('');
    onClose();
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
        className="flex-1 bg-zinc-950/55 dark:bg-black/75">
        <ScrollView
          className="flex-1"
          bounces={false}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="grow items-center justify-end sm:justify-center sm:p-4">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close sign in dialog"
            onPress={handleClose}
            className="absolute inset-0"
          />

          <View
            className="w-full max-w-[440px] overflow-hidden rounded-t-3xl border border-zinc-200 bg-zinc-50 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 sm:rounded-3xl"
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            <View className="flex-row items-center justify-between border-b border-red-700 bg-red-600 px-4 py-3.5 dark:border-red-900 dark:bg-red-700">
              <ThemedText
                accessibilityRole="header"
                themeColor="onHeader"
                className="text-lg font-bold leading-6">
                Sign In
              </ThemedText>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close sign in dialog"
                hitSlop={6}
                onPress={handleClose}
                className="size-10 cursor-pointer items-center justify-center rounded-xl active:bg-red-700 dark:active:bg-red-800">
                <MaterialCommunityIcons name="close" size={20} color={theme.onHeader} />
              </Pressable>
            </View>

            <View className="gap-3 p-4">
              <ThemedText type="small" themeColor="textSecondary">
                Sign in with your Supabase account to sync Living Dex boxes across mobile and web.
              </ThemedText>

              {!configured ? (
                <View
                  accessibilityRole="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 dark:border-red-900/60 dark:bg-[#3B1115]">
                  <ThemedText themeColor="accentText" className="text-xs">
                    Supabase env vars are not configured in .env.local.
                  </ThemedText>
                </View>
              ) : (
                <>
                  <View className="flex-row items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-900">
                    <MaterialCommunityIcons
                      name="email-outline"
                      size={18}
                      color={theme.textSecondary}
                    />
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      placeholder="Email address"
                      placeholderTextColor={theme.textSecondary}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="email-address"
                      textContentType="emailAddress"
                      accessibilityLabel="Email address"
                      className="flex-1 text-sm text-zinc-900 dark:text-zinc-50 web:outline-none"
                    />
                  </View>

                  <View className="flex-row items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-900">
                    <MaterialCommunityIcons
                      name="lock-outline"
                      size={18}
                      color={theme.textSecondary}
                    />
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Password"
                      placeholderTextColor={theme.textSecondary}
                      secureTextEntry
                      autoCapitalize="none"
                      textContentType="password"
                      returnKeyType="done"
                      onSubmitEditing={() => void handleSubmit()}
                      accessibilityLabel="Password"
                      className="flex-1 text-sm text-zinc-900 dark:text-zinc-50 web:outline-none"
                    />
                  </View>

                  {error && (
                    <View
                      accessibilityRole="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 dark:border-red-900/60 dark:bg-[#3B1115]">
                      <ThemedText themeColor="accentText" className="text-xs">
                        {error}
                      </ThemedText>
                    </View>
                  )}

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Sign In"
                    disabled={submitting}
                    onPress={() => void handleSubmit()}
                    className="mt-1 min-h-12 cursor-pointer flex-row items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 active:bg-red-700 dark:bg-red-700">
                    <MaterialCommunityIcons name="login" size={18} color={theme.onHeader} />
                    <ThemedText themeColor="onHeader" className="text-sm font-bold">
                      {submitting ? 'Signing in...' : 'Sign In'}
                    </ThemedText>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
