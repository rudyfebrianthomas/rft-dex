import { SymbolView } from 'expo-symbols';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AboutScreen } from '@/components/about-screen';
import { CreateLivingDexModal } from '@/components/create-living-dex-modal';
import { FloatingTypesBackground } from '@/components/floating-types-background';
import { GameDrawer } from '@/components/game-drawer';
import { LivingDexBoxes } from '@/components/living-dex-boxes';
import { LivingDexScreen } from '@/components/living-dex-screen';
import { LoginModal } from '@/components/login-modal';
import { type DrawerSection, PokedexDrawer } from '@/components/pokedex-drawer';
import { PokedexGrid } from '@/components/pokedex-grid';
import { PokedexHeader } from '@/components/pokedex-header';
import { SettingsScreen } from '@/components/settings-screen';
import { ThemedView } from '@/components/themed-view';
import { findDexMode } from '@/constants/dex-modes';
import { DEFAULT_GAME, findGameById } from '@/constants/games';
import { useAuth } from '@/context/auth-context';
import { useLivingDex } from '@/context/living-dex-context';
import { useTheme } from '@/hooks/use-theme';
import type { LivingDexMode, PokemonGame } from '@/types/pokemon';

const SECTION_TITLES: Record<DrawerSection, string> = {
  pokedex: 'Pokedex',
  boxes: 'Living Dex',
  settings: 'Settings',
  about: 'About',
};

export default function HomeScreen() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [gameDrawerOpen, setGameDrawerOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<DrawerSection>('pokedex');
  const [activeTrackerId, setActiveTrackerId] = useState<string | null>(null);
  const [selectedGame, setSelectedGame] = useState<PokemonGame>(DEFAULT_GAME);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const { user } = useAuth();
  const { trackers, createTracker } = useLivingDex();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const activeTracker =
    user && activeSection === 'boxes' && activeTrackerId
      ? (trackers.find((tracker) => tracker.id === activeTrackerId) ?? null)
      : null;

  const headerTitle = activeTracker ? activeTracker.name : SECTION_TITLES[activeSection];
  const headerSubtitle =
    activeSection === 'pokedex'
      ? selectedGame.title
      : activeSection === 'boxes'
        ? activeTracker
          ? `${findGameById(activeTracker.gameId).title} · ${findDexMode(activeTracker.dexMode).shortLabel}${activeTracker.isShiny ? ' ✨' : ''}`
          : 'PC Box Tracker'
        : activeSection === 'settings'
          ? 'Theme & Preferences'
          : 'App Info & Credits';
  const rightMode =
    activeSection === 'pokedex'
      ? 'game'
      : activeSection === 'boxes' && !activeTracker && user
        ? 'add'
        : 'none';

  const handleSelectSection = (section: DrawerSection) => {
    setActiveSection(section);
    setActiveTrackerId(null);
  };

  const handleOpenCreate = () => {
    if (!user) {
      setLoginModalOpen(true);
      return;
    }
    setCreateModalOpen(true);
  };

  const handleCreateTracker = async (
    name: string,
    game: PokemonGame,
    dexMode: LivingDexMode,
    isShiny: boolean
  ) => {
    const created = await createTracker(name, game, dexMode, isShiny);
    setCreateModalOpen(false);
    setActiveTrackerId(created.id);
  };

  return (
    <ThemedView className="relative flex-1 items-center overflow-hidden">
      <FloatingTypesBackground />
      <StatusBar style="light" />

      <View
        className={[
          'w-full items-center bg-red-600 dark:bg-red-700',
          activeSection !== 'pokedex' && 'border-b border-red-700 shadow-sm dark:border-red-900',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{ paddingTop: insets.top }}>
        <View className="w-full max-w-[960px] web:max-w-none">
          <PokedexHeader
            title={headerTitle}
            subtitle={headerSubtitle}
            rightMode={rightMode}
            menuOpen={menuOpen}
            gameDrawerOpen={gameDrawerOpen}
            selectedGame={selectedGame}
            onMenuPress={() => setMenuOpen(true)}
            onGamePress={() => setGameDrawerOpen(true)}
            onAddPress={handleOpenCreate}
          />
        </View>
      </View>

      <View className={activeSection === 'pokedex' ? 'flex-1 w-full items-center' : 'hidden'}>
        <View className="w-full items-center border-b border-red-700 bg-red-600 px-3 pb-3 pt-0.5 shadow-sm dark:border-red-900 dark:bg-red-700">
          <View
            className={[
              'w-full max-w-[960px] web:max-w-none flex-row items-center gap-2 rounded-2xl border bg-white px-3 py-2 shadow-sm dark:bg-zinc-950',
              searchFocused
                ? 'border-white dark:border-red-400'
                : 'border-red-200/80 dark:border-zinc-800',
            ].join(' ')}>
            <SymbolView
              name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
              size={18}
              tintColor={theme.textSecondary}
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder={`Search ${selectedGame.title} by name or #...`}
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              accessibilityLabel="Search Pokemon by name or number"
              className="flex-1 text-sm text-zinc-900 dark:text-zinc-50 web:outline-none"
            />
            {searchQuery.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={8}
                onPress={() => setSearchQuery('')}
                className="size-7 cursor-pointer items-center justify-center rounded-full bg-zinc-200 dark:bg-zinc-800">
                <SymbolView
                  name={{ ios: 'xmark', android: 'close', web: 'close' }}
                  size={14}
                  tintColor={theme.textSecondary}
                />
              </Pressable>
            )}
          </View>
        </View>

        <View className="w-full max-w-[960px] web:max-w-none flex-1">
          <PokedexGrid game={selectedGame} searchQuery={searchQuery} />
        </View>
      </View>

      {activeSection !== 'pokedex' && (
        <View className="w-full max-w-[960px] web:max-w-none flex-1">
          {activeSection === 'boxes' &&
            (activeTracker ? (
              <LivingDexBoxes tracker={activeTracker} />
            ) : (
              <LivingDexScreen
                onOpenCreate={handleOpenCreate}
                onOpenLogin={() => setLoginModalOpen(true)}
                onSelectTracker={(tracker) => setActiveTrackerId(tracker.id)}
              />
            ))}
          {activeSection === 'settings' && <SettingsScreen />}
          {activeSection === 'about' && <AboutScreen />}
        </View>
      )}

      <PokedexDrawer
        open={menuOpen}
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onOpenLogin={() => setLoginModalOpen(true)}
        onClose={() => setMenuOpen(false)}
      />

      <GameDrawer
        open={gameDrawerOpen}
        selectedGame={selectedGame}
        onSelectGame={setSelectedGame}
        onClose={() => setGameDrawerOpen(false)}
      />

      <CreateLivingDexModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateTracker}
      />

      <LoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />
    </ThemedView>
  );
}
