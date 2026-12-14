import * as SystemUI from 'expo-system-ui';
import { act, renderHook } from '@testing-library/react-native';
import { Appearance } from 'react-native';

import { Colors } from '@/constants/theme';
import { ThemePreferenceProvider, useThemePreference } from '@/context/theme-context';
import { useTheme } from '@/hooks/use-theme';

describe('context/theme-context', () => {
  it('throws when useThemePreference is called outside provider', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useThemePreference())).rejects.toThrow(
      'useThemePreference must be used inside ThemePreferenceProvider'
    );
    spy.mockRestore();
  });

  it('defaults to system mode and updates resolvedTheme & SystemUI when changed', async () => {
    jest.spyOn(Appearance, 'getColorScheme').mockReturnValue('light');
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemePreferenceProvider>{children}</ThemePreferenceProvider>
    );

    const { result } = await renderHook(
      () => ({ pref: useThemePreference(), colors: useTheme() }),
      { wrapper }
    );

    expect(result.current.pref.themeMode).toBe('system');
    expect(result.current.pref.resolvedTheme).toBe('light');
    expect(result.current.colors).toEqual(Colors.light);

    await act(async () => {
      result.current.pref.setThemeMode('dark');
    });

    expect(result.current.pref.themeMode).toBe('dark');
    expect(result.current.pref.resolvedTheme).toBe('dark');
    expect(result.current.colors).toEqual(Colors.dark);
    expect(SystemUI.setBackgroundColorAsync).toHaveBeenCalledWith(Colors.dark.background);
  });
});
