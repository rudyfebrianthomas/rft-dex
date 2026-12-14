import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { View } from 'react-native';

import { POKEMON_TYPE_CONFIG } from '@/constants/pokemon-types';
import type { PokemonTypeName } from '@/types/pokemon';

/** Circular icon badges for a Pokemon's types. */
export function PokemonTypeIcons({ types }: { types: readonly PokemonTypeName[] }) {
  if (types.length === 0) {
    return <View className="mt-1 h-4" />;
  }

  return (
    <View className="mt-1 h-4 flex-row items-center justify-center gap-1">
      {types.map((typeName) => {
        const config = POKEMON_TYPE_CONFIG[typeName];
        return (
          <View
            key={typeName}
            accessibilityLabel={config.label}
            style={{ backgroundColor: config.color }}
            className="size-4 items-center justify-center rounded-full">
            <MaterialCommunityIcons
              name={config.icon}
              size={10}
              color={config.iconColor}
            />
          </View>
        );
      })}
    </View>
  );
}
