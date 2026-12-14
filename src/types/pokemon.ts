export type PokeApiNamedResource = {
  name: string;
  url: string;
};

export type PokeApiListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokeApiNamedResource[];
};

export type PokeApiPokedexEntry = {
  entry_number: number;
  pokemon_species: PokeApiNamedResource;
};

export type PokeApiPokedexResponse = {
  id: number;
  name: string;
  pokemon_entries: PokeApiPokedexEntry[];
};

export type PokemonTypeName =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export type PokeApiTypePokemonSlot = {
  slot: number;
  pokemon: PokeApiNamedResource;
};

export type PokeApiTypeResponse = {
  id: number;
  name: string;
  pokemon: PokeApiTypePokemonSlot[];
};

export type LivingDexMode =
  | 'living'
  | 'living-form'
  | 'final-form'
  | 'final-form-form';

export type PokemonEntry = {
  speciesId: number;
  dexNumber: string;
  name: string;
  spriteUrl: string;
  types: readonly PokemonTypeName[];
  slotKey?: string;
};

export type LivingDexSlotEntry = PokemonEntry & {
  slotKey: string;
};

export type GamePillSide = {
  label: string;
  color: string;
  borderColor: string;
  textColor: string;
};

export type PokemonGame = {
  id: string;
  initials: string;
  title: string;
  region: string;
  color: string;
  sides: readonly [GamePillSide] | readonly [GamePillSide, GamePillSide];
  pokedexIds: readonly string[];
};

export type PokemonGameGroup = {
  id: string;
  label: string;
  games: readonly PokemonGame[];
};

export type LivingDexTracker = {
  id: string;
  name: string;
  gameId: string;
  dexMode: LivingDexMode;
  isShiny: boolean;
  isPinned: boolean;
  sortOrder: number;
  caughtSlotKeys: readonly string[];
  createdAt: number;
};

export type PokemonStatEntry = {
  key: string;
  label: string;
  baseStat: number;
  effort: number;
};

export type PokemonAbilityDetail = {
  name: string;
  label: string;
  isHidden: boolean;
  slot: number;
  effect: string;
};

export type PokemonMoveDetail = {
  name: string;
  label: string;
  learnMethod: string;
  levelLearnedAt: number;
  versionGroup: string;
};

export type PokemonFlavorEntry = {
  version: string;
  versionLabel: string;
  text: string;
};

export type PokemonEvolutionNode = {
  speciesId: number;
  name: string;
  dexNumber: string;
  spriteUrl: string;
  triggerLabel: string;
  evolvesTo: readonly PokemonEvolutionNode[];
};

export type PokemonVarietyInfo = {
  pokemonId: number;
  slug: string;
  label: string;
  isDefault: boolean;
  homeSpriteUrl: string;
  fallbackSpriteUrl: string;
};

export type PokemonFormInfo = {
  name: string;
  label: string;
  homeSpriteUrl: string | null;
  sprites: PokemonSpriteSet;
};

export type PokemonTypeMatchup = {
  typeName: PokemonTypeName;
  multiplier: number;
};

export type PokemonEncounterLocation = {
  areaLabel: string;
  versions: readonly string[];
};

export type PokemonSpriteSet = {
  artworkDefault: string | null;
  artworkShiny: string | null;
  homeDefault: string | null;
  homeShiny: string | null;
  homeFemale: string | null;
  homeShinyFemale: string | null;
  defaultSprite: string | null;
  shinySprite: string | null;
  femaleSprite: string | null;
  shinyFemaleSprite: string | null;
  showdownDefault: string | null;
  showdownShiny: string | null;
  showdownFemale: string | null;
  showdownShinyFemale: string | null;
};

export type PokemonFullDetail = {
  speciesId: number;
  pokemonId: number;
  dexNumber: string;
  name: string;
  varietySlug: string;
  genus: string;
  generationLabel: string;
  isBaby: boolean;
  isLegendary: boolean;
  isMythical: boolean;
  hasGenderDifferences: boolean;
  formsSwitchable: boolean;
  heightMeters: number;
  weightKg: number;
  baseExperience: number | null;
  captureRate: number;
  baseHappiness: number | null;
  growthRate: string;
  color: string;
  shape: string;
  habitat: string;
  genderRate: number;
  hatchCounter: number | null;
  eggGroups: readonly string[];
  heldItems: readonly { name: string; label: string; rarity: number }[];
  pokedexNumbers: readonly { dexLabel: string; entryNumber: number }[];
  types: readonly PokemonTypeName[];
  stats: readonly PokemonStatEntry[];
  abilities: readonly PokemonAbilityDetail[];
  pastAbilitiesSummary: readonly string[];
  pastTypesSummary: readonly string[];
  weaknesses: readonly PokemonTypeMatchup[];
  resistances: readonly PokemonTypeMatchup[];
  immunities: readonly PokemonTypeMatchup[];
  flavorEntries: readonly PokemonFlavorEntry[];
  varieties: readonly PokemonVarietyInfo[];
  forms: readonly PokemonFormInfo[];
  evolutionChain: PokemonEvolutionNode | null;
  encounters: readonly PokemonEncounterLocation[];
  moves: readonly PokemonMoveDetail[];
  sprites: PokemonSpriteSet;
  cries: { latest: string | null; legacy: string | null };
};
