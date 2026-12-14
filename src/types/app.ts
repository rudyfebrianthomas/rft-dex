import type MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';

import type { LivingDexMode, LivingDexSlotEntry } from '@/types/pokemon';

export type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type DrawerSection = 'pokedex' | 'boxes' | 'settings' | 'about';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export type ThemeMode = 'system' | 'light' | 'dark';

export type ResolvedTheme = 'light' | 'dark';

export type GenerationRange = {
  id: string;
  label: string;
  minId: number;
  maxId: number;
};

export type PokemonTypeStyle = {
  label: string;
  icon: MaterialIconName;
  color: string;
  iconColor: string;
};

export type LivingDexModeOption = {
  id: LivingDexMode;
  label: string;
  shortLabel: string;
  description: string;
  icon: MaterialIconName;
};

export type BoxableFormMeta = {
  key: string;
  name: string;
  spriteFile: string;
  gen: number;
  evolves?: true;
};

export type BoxLayout = {
  columns: number;
  size: number;
};

export type PokemonBoxChunk = {
  boxNumber: number;
  rangeLabel: string;
  entries: LivingDexSlotEntry[];
};

export type SelectorOption = {
  value: string;
  label: string;
};
