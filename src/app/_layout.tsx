import '@/global.css';
import 'react-native-reanimated';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';

import { AuthProvider } from '@/context/auth-context';
import { LivingDexProvider } from '@/context/living-dex-context';
import { ThemePreferenceProvider } from '@/context/theme-context';
import { useTheme } from '@/hooks/use-theme';

SplashScreen.preventAutoHideAsync();

const WEB_SCROLLBAR_STYLE_ID = 'rft-dex-hide-scrollbars';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 60,
      gcTime: 1000 * 60 * 60 * 24,
      retry: 1,
    },
  },
});

function ThemedStack() {
  const theme = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.background },
          animation: Platform.OS === 'android' ? 'fade' : 'default',
          freezeOnBlur: false,
        }}
      />
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }
    if (document.getElementById(WEB_SCROLLBAR_STYLE_ID)) {
      return;
    }
    const style = document.createElement('style');
    style.id = WEB_SCROLLBAR_STYLE_ID;
    style.textContent =
      '* { scrollbar-width: none; -ms-overflow-style: none; } *::-webkit-scrollbar { display: none; }';
    document.head.appendChild(style);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemePreferenceProvider>
        <AuthProvider>
          <LivingDexProvider>
            <ThemedStack />
          </LivingDexProvider>
        </AuthProvider>
      </ThemePreferenceProvider>
    </QueryClientProvider>
  );
}
