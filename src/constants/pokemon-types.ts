import type { PokemonTypeStyle } from '@/types/app';
import type { PokemonTypeName } from '@/types/pokemon';

export type { PokemonTypeStyle } from '@/types/app';

export const POKEMON_TYPE_CONFIG: Record<PokemonTypeName, PokemonTypeStyle> = {
  normal: { label: 'Normal', icon: 'record-circle-outline', color: '#8A8970', iconColor: '#FFFFFF' },
  fire: { label: 'Fire', icon: 'fire', color: '#EA580C', iconColor: '#FFFFFF' },
  water: { label: 'Water', icon: 'water', color: '#3B82F6', iconColor: '#FFFFFF' },
  electric: { label: 'Electric', icon: 'lightning-bolt', color: '#FACC15', iconColor: '#5C4100' },
  grass: { label: 'Grass', icon: 'leaf', color: '#16A34A', iconColor: '#FFFFFF' },
  ice: { label: 'Ice', icon: 'snowflake', color: '#06B6D4', iconColor: '#FFFFFF' },
  fighting: { label: 'Fighting', icon: 'boxing-glove', color: '#DC2626', iconColor: '#FFFFFF' },
  poison: { label: 'Poison', icon: 'flask', color: '#9333EA', iconColor: '#FFFFFF' },
  ground: { label: 'Ground', icon: 'terrain', color: '#CA8A04', iconColor: '#FFFFFF' },
  flying: { label: 'Flying', icon: 'feather', color: '#60A5FA', iconColor: '#0C2D59' },
  psychic: { label: 'Psychic', icon: 'eye', color: '#EC4899', iconColor: '#FFFFFF' },
  bug: { label: 'Bug', icon: 'bug', color: '#65A30D', iconColor: '#FFFFFF' },
  rock: { label: 'Rock', icon: 'diamond-stone', color: '#A16207', iconColor: '#FFFFFF' },
  ghost: { label: 'Ghost', icon: 'ghost', color: '#6366F1', iconColor: '#FFFFFF' },
  dragon: { label: 'Dragon', icon: 'snake', color: '#4338CA', iconColor: '#FFFFFF' },
  dark: { label: 'Dark', icon: 'moon-waning-crescent', color: '#374151', iconColor: '#FFFFFF' },
  steel: { label: 'Steel', icon: 'nut', color: '#64748B', iconColor: '#FFFFFF' },
  fairy: { label: 'Fairy', icon: 'star-four-points', color: '#F472B6', iconColor: '#581C87' },
};

export const POKEMON_TYPE_IDS = [
  'normal',
  'fighting',
  'flying',
  'poison',
  'ground',
  'rock',
  'bug',
  'ghost',
  'steel',
  'fire',
  'water',
  'grass',
  'electric',
  'psychic',
  'ice',
  'dragon',
  'dark',
  'fairy',
] as const satisfies readonly PokemonTypeName[];
