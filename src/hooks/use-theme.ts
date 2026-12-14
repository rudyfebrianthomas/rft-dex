import { Colors } from '@/constants/theme';
import { useThemePreference } from '@/context/theme-context';

export function useTheme() {
  const { resolvedTheme } = useThemePreference();

  return Colors[resolvedTheme];
}
