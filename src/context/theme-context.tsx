import * as SystemUI from 'expo-system-ui';
import { useColorScheme } from 'nativewind';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import { Appearance, Platform } from 'react-native';

import { Colors } from '@/constants/theme';
import type { ResolvedTheme, ThemeMode } from '@/types/app';

export type { ResolvedTheme, ThemeMode } from '@/types/app';

type ThemeContextValue = {
  themeMode: ThemeMode;
  systemTheme: ResolvedTheme;
  resolvedTheme: ResolvedTheme;
  setThemeMode: (mode: ThemeMode) => void;
};

const STORAGE_KEY = 'rft-dex-theme-mode';

function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

function getSystemThemeSnapshot(): ResolvedTheme {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

function getServerSystemTheme(): ResolvedTheme {
  return 'light';
}

function subscribeSystemTheme(onStoreChange: () => void): () => void {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', onStoreChange);
    return () => mediaQuery.removeEventListener('change', onStoreChange);
  }
  const subscription = Appearance.addChangeListener(onStoreChange);
  return () => subscription.remove();
}

let currentThemeMode: ThemeMode = 'system';
let hasLoadedStoredMode = false;
const modeListeners = new Set<() => void>();

function getThemeModeSnapshot(): ThemeMode {
  if (!hasLoadedStoredMode && Platform.OS === 'web' && typeof window !== 'undefined') {
    hasLoadedStoredMode = true;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isThemeMode(saved)) {
        currentThemeMode = saved;
      }
    } catch {
      // Ignore storage access errors in restricted browser contexts.
    }
  }
  return currentThemeMode;
}

function getServerThemeMode(): ThemeMode {
  return 'system';
}

function subscribeThemeMode(listener: () => void): () => void {
  modeListeners.add(listener);
  return () => {
    modeListeners.delete(listener);
  };
}

function updateStoredThemeMode(nextMode: ThemeMode) {
  currentThemeMode = nextMode;
  hasLoadedStoredMode = true;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage write errors.
    }
  }
  modeListeners.forEach((listener) => listener());
}

function syncPlatformSurface(resolvedTheme: ResolvedTheme) {
  const backgroundColor = Colors[resolvedTheme].background;

  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
      document.documentElement.style.backgroundColor = backgroundColor;
      if (document.body) {
        document.body.style.backgroundColor = backgroundColor;
      }
    }
    return;
  }

  void SystemUI.setBackgroundColorAsync(backgroundColor);
}

const ThemePreferenceContext = createContext<ThemeContextValue | null>(null);

/** Manages light, dark, and system-default theme preference across mobile, web, and SSR. */
export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const { setColorScheme } = useColorScheme();
  const themeMode = useSyncExternalStore(
    subscribeThemeMode,
    getThemeModeSnapshot,
    getServerThemeMode
  );
  const systemTheme = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemThemeSnapshot,
    getServerSystemTheme
  );

  const resolvedTheme: ResolvedTheme = themeMode === 'system' ? systemTheme : themeMode;

  useEffect(() => {
    setColorScheme(themeMode);
    syncPlatformSurface(resolvedTheme);
  }, [resolvedTheme, setColorScheme, themeMode]);

  const setThemeMode = useCallback((nextMode: ThemeMode) => {
    updateStoredThemeMode(nextMode);
  }, []);

  const value = useMemo(
    () => ({
      themeMode,
      systemTheme,
      resolvedTheme,
      setThemeMode,
    }),
    [resolvedTheme, setThemeMode, systemTheme, themeMode]
  );

  return (
    <ThemePreferenceContext.Provider value={value}>{children}</ThemePreferenceContext.Provider>
  );
}

export function useThemePreference(): ThemeContextValue {
  const context = useContext(ThemePreferenceContext);
  if (!context) {
    throw new Error('useThemePreference must be used inside ThemePreferenceProvider');
  }
  return context;
}
