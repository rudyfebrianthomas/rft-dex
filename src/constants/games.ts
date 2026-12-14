import type { GenerationRange } from '@/types/app';
import type { PokemonGame, PokemonGameGroup } from '@/types/pokemon';

export type { GenerationRange } from '@/types/app';

export const GENERATION_RANGES: readonly GenerationRange[] = [
  { id: 'gen-1', label: 'Generation I', minId: 1, maxId: 151 },
  { id: 'gen-2', label: 'Generation II', minId: 152, maxId: 251 },
  { id: 'gen-3', label: 'Generation III', minId: 252, maxId: 386 },
  { id: 'gen-4', label: 'Generation IV', minId: 387, maxId: 493 },
  { id: 'gen-5', label: 'Generation V', minId: 494, maxId: 649 },
  { id: 'gen-6', label: 'Generation VI', minId: 650, maxId: 721 },
  { id: 'gen-7', label: 'Generation VII', minId: 722, maxId: 809 },
  { id: 'gen-8', label: 'Generation VIII', minId: 810, maxId: 905 },
  { id: 'gen-9', label: 'Generation IX', minId: 906, maxId: 1025 },
];

export const SPECTRUM_BANDS = ['#93C5FD', '#C4B5FD', '#6EE7B7', '#FDE047', '#FDA4AF'] as const;

export const NATIONAL_DEX_GAME: PokemonGame = {
  id: 'all',
  initials: 'ALL',
  title: 'All Pokemon',
  region: 'National Dex',
  color: '#DC2626',
  sides: [
    {
      label: 'ALL POKEMON',
      color: '#F4F4F5',
      borderColor: '#71717A',
      textColor: '#1E1B4B',
    },
  ],
  pokedexIds: ['national'],
};

export const DEFAULT_GAME = NATIONAL_DEX_GAME;

export const POKEMON_GAME_GROUPS: readonly PokemonGameGroup[] = [
  {
    id: 'spin-offs',
    label: 'Spin-offs',
    games: [
      {
        id: 'champions',
        initials: 'CH',
        title: 'Champions',
        region: 'Champions',
        color: '#EBD075',
        sides: [
          { label: 'Champions', color: '#EBD075', borderColor: '#B89B38', textColor: '#5C4304' },
        ],
        pokedexIds: ['champions'],
      },
    ],
  },
  {
    id: 'gen-1',
    label: 'Generation I',
    games: [
      {
        id: 'rb',
        initials: 'RB',
        title: 'Red & Blue',
        region: 'Kanto',
        color: '#FA706B',
        sides: [
          { label: 'Red', color: '#FA706B', borderColor: '#D9433E', textColor: '#6B0F0C' },
          { label: 'Blue', color: '#6CB6F5', borderColor: '#3B82C4', textColor: '#0C2D59' },
        ],
        pokedexIds: ['kanto'],
      },
      {
        id: 'y',
        initials: 'Y',
        title: 'Yellow',
        region: 'Kanto',
        color: '#FDE068',
        sides: [
          { label: 'Yellow', color: '#FDE068', borderColor: '#D4B22A', textColor: '#5C4100' },
        ],
        pokedexIds: ['kanto'],
      },
    ],
  },
  {
    id: 'gen-2',
    label: 'Generation II',
    games: [
      {
        id: 'gs',
        initials: 'GS',
        title: 'Gold & Silver',
        region: 'Johto',
        color: '#E5CA78',
        sides: [
          { label: 'Gold', color: '#E5CA78', borderColor: '#B89B42', textColor: '#573E05' },
          { label: 'Silver', color: '#B2BEC6', borderColor: '#7D8D97', textColor: '#1E293B' },
        ],
        pokedexIds: ['original-johto'],
      },
      {
        id: 'c',
        initials: 'C',
        title: 'Crystal',
        region: 'Johto',
        color: '#8CE2F2',
        sides: [
          { label: 'Crystal', color: '#8CE2F2', borderColor: '#40B2C7', textColor: '#083344' },
        ],
        pokedexIds: ['original-johto'],
      },
    ],
  },
  {
    id: 'gen-3',
    label: 'Generation III',
    games: [
      {
        id: 'rs',
        initials: 'RS',
        title: 'Ruby & Sapphire',
        region: 'Hoenn',
        color: '#F47174',
        sides: [
          { label: 'Ruby', color: '#F47174', borderColor: '#C94044', textColor: '#6B0B1A' },
          { label: 'Sapphire', color: '#9999E6', borderColor: '#6161BD', textColor: '#1E1B4B' },
        ],
        pokedexIds: ['hoenn'],
      },
      {
        id: 'e',
        initials: 'E',
        title: 'Emerald',
        region: 'Hoenn',
        color: '#7EE8B8',
        sides: [
          { label: 'Emerald', color: '#7EE8B8', borderColor: '#36B37C', textColor: '#064E3B' },
        ],
        pokedexIds: ['hoenn'],
      },
      {
        id: 'frlg',
        initials: 'FRLG',
        title: 'FireRed & LeafGreen',
        region: 'Kanto',
        color: '#FA706B',
        sides: [
          { label: 'FireRed', color: '#FA706B', borderColor: '#D9433E', textColor: '#6B1D06' },
          { label: 'LeafGreen', color: '#8FD694', borderColor: '#4BA352', textColor: '#14532D' },
        ],
        pokedexIds: ['kanto'],
      },
    ],
  },
  {
    id: 'gen-4',
    label: 'Generation IV',
    games: [
      {
        id: 'dp',
        initials: 'DP',
        title: 'Diamond & Pearl',
        region: 'Sinnoh',
        color: '#7CC4FA',
        sides: [
          { label: 'Diamond', color: '#7CC4FA', borderColor: '#3D8FD1', textColor: '#0C335E' },
          { label: 'Pearl', color: '#F5A3C7', borderColor: '#C96592', textColor: '#6D1640' },
        ],
        pokedexIds: ['original-sinnoh'],
      },
      {
        id: 'pt',
        initials: 'Pt',
        title: 'Platinum',
        region: 'Sinnoh',
        color: '#B4BCC4',
        sides: [
          { label: 'Platinum', color: '#B4BCC4', borderColor: '#7B848E', textColor: '#1E293B' },
        ],
        pokedexIds: ['extended-sinnoh'],
      },
      {
        id: 'hgss',
        initials: 'HGSS',
        title: 'HeartGold & SoulSilver',
        region: 'Johto',
        color: '#E8B85D',
        sides: [
          { label: 'HeartGold', color: '#E8B85D', borderColor: '#BA8B2F', textColor: '#593805' },
          { label: 'SoulSilver', color: '#B8C2CC', borderColor: '#7F8C99', textColor: '#1E293B' },
        ],
        pokedexIds: ['updated-johto'],
      },
    ],
  },
  {
    id: 'gen-5',
    label: 'Generation V',
    games: [
      {
        id: 'bw',
        initials: 'BW',
        title: 'Black & White',
        region: 'Unova',
        color: '#3F3F46',
        sides: [
          { label: 'Black', color: '#3F3F46', borderColor: '#27272A', textColor: '#F4F4F5' },
          { label: 'White', color: '#F4F4F5', borderColor: '#A1A1AA', textColor: '#334155' },
        ],
        pokedexIds: ['original-unova'],
      },
      {
        id: 'b2w2',
        initials: 'B2W2',
        title: 'Black 2 & White 2',
        region: 'Unova',
        color: '#27272A',
        sides: [
          { label: 'Black 2', color: '#27272A', borderColor: '#18181B', textColor: '#E4E4E7' },
          { label: 'White 2', color: '#E4E4E7', borderColor: '#A1A1AA', textColor: '#334155' },
        ],
        pokedexIds: ['updated-unova'],
      },
    ],
  },
  {
    id: 'gen-6',
    label: 'Generation VI',
    games: [
      {
        id: 'xy',
        initials: 'XY',
        title: 'X & Y',
        region: 'Kalos',
        color: '#60A5FA',
        sides: [
          { label: 'X', color: '#60A5FA', borderColor: '#2563EB', textColor: '#0F295C' },
          { label: 'Y', color: '#F87171', borderColor: '#DC2626', textColor: '#6B0F0C' },
        ],
        pokedexIds: ['kalos-central', 'kalos-coastal', 'kalos-mountain'],
      },
      {
        id: 'oras',
        initials: 'ORAS',
        title: 'Omega Ruby & Alpha Sapphire',
        region: 'Hoenn',
        color: '#FB7185',
        sides: [
          { label: 'Omega Ruby', color: '#FB7185', borderColor: '#E11D48', textColor: '#6B0B24' },
          {
            label: 'Alpha Sapphire',
            color: '#60A5FA',
            borderColor: '#2563EB',
            textColor: '#0F295C',
          },
        ],
        pokedexIds: ['updated-hoenn'],
      },
    ],
  },
  {
    id: 'gen-7',
    label: 'Generation VII',
    games: [
      {
        id: 'sm',
        initials: 'SM',
        title: 'Sun & Moon',
        region: 'Alola',
        color: '#FDBA74',
        sides: [
          { label: 'Sun', color: '#FDBA74', borderColor: '#EA580C', textColor: '#6C2706' },
          { label: 'Moon', color: '#A5B4FC', borderColor: '#4F46E5', textColor: '#1E1B4B' },
        ],
        pokedexIds: ['original-alola'],
      },
      {
        id: 'usum',
        initials: 'USUM',
        title: 'Ultra Sun & Ultra Moon',
        region: 'Alola',
        color: '#FB923C',
        sides: [
          { label: 'Ultra Sun', color: '#FB923C', borderColor: '#C2410C', textColor: '#5C1E04' },
          { label: 'Ultra Moon', color: '#818CF8', borderColor: '#4338CA', textColor: '#1E1B4B' },
        ],
        pokedexIds: ['updated-alola'],
      },
      {
        id: 'lgpe',
        initials: 'LGPE',
        title: "Let's Go Pikachu & Eevee",
        region: 'Kanto',
        color: '#FDE047',
        sides: [
          {
            label: "Let's Go Pikachu",
            color: '#FDE047',
            borderColor: '#CA8A04',
            textColor: '#5C4100',
          },
          {
            label: "Let's Go Eevee",
            color: '#D9A760',
            borderColor: '#A16207',
            textColor: '#4D2C06',
          },
        ],
        pokedexIds: ['letsgo-kanto'],
      },
    ],
  },
  {
    id: 'gen-8',
    label: 'Generation VIII',
    games: [
      {
        id: 'swsh',
        initials: 'SwSh',
        title: 'Sword & Shield',
        region: 'Galar',
        color: '#7DD3FC',
        sides: [
          { label: 'Sword', color: '#7DD3FC', borderColor: '#0284C7', textColor: '#0C3559' },
          { label: 'Shield', color: '#F472B6', borderColor: '#BE185D', textColor: '#6B0F3D' },
        ],
        pokedexIds: ['galar'],
      },
      {
        id: 'bdsp',
        initials: 'BDSP',
        title: 'Brilliant Diamond & Shining Pearl',
        region: 'Sinnoh',
        color: '#67E8F9',
        sides: [
          {
            label: 'Brilliant Diamond',
            color: '#67E8F9',
            borderColor: '#0891B2',
            textColor: '#083344',
          },
          {
            label: 'Shining Pearl',
            color: '#F0ABFC',
            borderColor: '#A21CAF',
            textColor: '#581C87',
          },
        ],
        pokedexIds: ['original-sinnoh'],
      },
      {
        id: 'la',
        initials: 'LA',
        title: 'Legends: Arceus',
        region: 'Hisui',
        color: '#E2C275',
        sides: [
          {
            label: 'Legends: Arceus',
            color: '#E2C275',
            borderColor: '#A16207',
            textColor: '#543C06',
          },
        ],
        pokedexIds: ['hisui'],
      },
    ],
  },
  {
    id: 'gen-9',
    label: 'Generation IX',
    games: [
      {
        id: 'sv',
        initials: 'SV',
        title: 'Scarlet & Violet',
        region: 'Paldea',
        color: '#FB7185',
        sides: [
          { label: 'Scarlet', color: '#FB7185', borderColor: '#DC2626', textColor: '#6B0B1E' },
          { label: 'Violet', color: '#C084FC', borderColor: '#7C3AED', textColor: '#3B0764' },
        ],
        pokedexIds: ['paldea'],
      },
      {
        id: 'lza',
        initials: 'LZA',
        title: 'Legends: Z-A',
        region: 'Lumiose City',
        color: '#5EEAD4',
        sides: [
          {
            label: 'Legends: Z-A',
            color: '#5EEAD4',
            borderColor: '#0F766E',
            textColor: '#0F3D38',
          },
        ],
        pokedexIds: ['lumiose-city'],
      },
    ],
  },
];

const ALL_GAMES: readonly PokemonGame[] = [
  NATIONAL_DEX_GAME,
  ...POKEMON_GAME_GROUPS.flatMap((group) => group.games),
];

export function findGameById(gameId: string): PokemonGame {
  return ALL_GAMES.find((game) => game.id === gameId) ?? DEFAULT_GAME;
}
