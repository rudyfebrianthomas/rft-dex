import '@testing-library/react-native/matchers';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    useSafeAreaFrame: () => ({ x: 0, y: 0, width: 390, height: 844 }),
  };
});

jest.mock('expo-system-ui', () => ({
  setBackgroundColorAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-symbols', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SymbolView: (props: Record<string, unknown>) => React.createElement(View, props),
  };
});

jest.mock('@expo/vector-icons/MaterialCommunityIcons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockMaterialCommunityIcons({
    name,
    ...rest
  }: {
    name?: string;
    [key: string]: unknown;
  }) {
    return React.createElement(Text, rest, name ?? '');
  };
});

jest.mock('expo-image', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    Image: (props: Record<string, unknown>) => React.createElement(View, props),
  };
});

export const mockAudioPlayer = {
  play: jest.fn(),
  pause: jest.fn(),
  seekTo: jest.fn(() => Promise.resolve()),
  replace: jest.fn(),
};

jest.mock('expo-audio', () => ({
  useAudioPlayer: jest.fn(() => mockAudioPlayer),
}));

export const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  canGoBack: jest.fn(() => true),
  setParams: jest.fn(),
};

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: jest.fn(() => ({ id: '25' })),
}));

jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: {
      View,
      createAnimatedComponent: (Comp: unknown) => Comp,
    },
    View,
    Easing: {
      linear: jest.fn(),
      in: jest.fn((fn: unknown) => fn),
      out: jest.fn((fn: unknown) => fn),
      inOut: jest.fn((fn: unknown) => fn),
      cubic: jest.fn(),
    },
    useSharedValue: <T,>(initial: T) => {
      let current = initial;
      return {
        get value() {
          return current;
        },
        set value(next: T) {
          current = next;
        },
        set: (next: T) => {
          current = next;
        },
        get: () => current,
      };
    },
    useAnimatedStyle: (updater: () => Record<string, unknown>) => {
      try {
        return updater();
      } catch {
        return {};
      }
    },
    useReducedMotion: jest.fn(() => false),
    withSpring: <T,>(value: T) => value,
    withTiming: <T,>(value: T) => value,
    withRepeat: <T,>(value: T) => value,
    cancelAnimation: jest.fn(),
  };
});

jest.mock('nativewind', () => {
  let colorScheme: 'light' | 'dark' | 'system' = 'light';
  const setColorScheme = jest.fn((next: 'light' | 'dark' | 'system') => {
    colorScheme = next;
  });
  return {
    useColorScheme: () => ({
      colorScheme,
      setColorScheme,
      toggleColorScheme: jest.fn(),
    }),
    cssInterop: <T,>(component: T) => component,
    remapProps: <T,>(component: T) => component,
  };
});

jest.setTimeout(15000);

beforeEach(() => {
  jest.clearAllMocks();
});
