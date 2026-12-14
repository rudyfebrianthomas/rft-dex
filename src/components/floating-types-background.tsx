import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { memo, useEffect, useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { POKEMON_TYPE_CONFIG, POKEMON_TYPE_IDS } from '@/constants/pokemon-types';
import type { PokemonTypeName } from '@/types/pokemon';

const EDGE_BUFFER = 56;
const TYPE_COPIES = 2;

type FloatingIconSpec = {
  id: string;
  typeName: PokemonTypeName;
  topPercent: number;
  initialPhase: number;
  durationMs: number;
  badgeSize: number;
  bobAmplitude: number;
  verticalPhase: number;
};

// 36 floating type badges (2x all 18 types) spread deterministically across 9 rows.
const FLOATING_ICONS: readonly FloatingIconSpec[] = Array.from(
  { length: POKEMON_TYPE_IDS.length * TYPE_COPIES },
  (_, index) => {
    const typeName = POKEMON_TYPE_IDS[index % POKEMON_TYPE_IDS.length];
    const row = index % 9;
    const col = Math.floor(index / 9);
    const topPercent = 4 + row * 10.5 + (col % 2 === 0 ? 0 : 2.5);
    const initialPhase = (col / 4 + row * 0.13) % 1;
    const durationMs = 25000 + (index % 6) * 3500;
    const badgeSize = 30 + (index % 3) * 6;
    const bobAmplitude = 7 + (index % 3) * 3;
    const verticalPhase = (index * Math.PI) / 5;

    return {
      id: `${typeName}-${index}`,
      typeName,
      topPercent,
      initialPhase,
      durationMs,
      badgeSize,
      bobAmplitude,
      verticalPhase,
    };
  }
);

const FloatingTypeGlyph = memo(function FloatingTypeGlyph({
  spec,
  containerWidth,
  reducedMotion,
}: {
  spec: FloatingIconSpec;
  containerWidth: number;
  reducedMotion: boolean;
}) {
  const progress = useSharedValue(0);
  const config = POKEMON_TYPE_CONFIG[spec.typeName];
  const iconSize = Math.round(spec.badgeSize * 0.56);

  useEffect(() => {
    if (reducedMotion || containerWidth <= 0) {
      cancelAnimation(progress);
      progress.set(0);
      return;
    }

    progress.set(0);
    progress.set(
      withRepeat(
        withTiming(1, {
          duration: spec.durationMs,
          easing: Easing.linear,
        }),
        -1,
        false
      )
    );

    return () => cancelAnimation(progress);
  }, [containerWidth, progress, reducedMotion, spec.durationMs]);

  const animatedStyle = useAnimatedStyle(() => {
    const wrapped = (progress.value + spec.initialPhase) % 1;
    const travelSpan = containerWidth + EDGE_BUFFER * 2;
    const translateX = -EDGE_BUFFER + wrapped * travelSpan;
    const waveAngle = wrapped * Math.PI * 2 + spec.verticalPhase;
    const translateY = Math.sin(waveAngle) * spec.bobAmplitude;
    const rotateDeg = Math.sin(waveAngle) * 10;

    return {
      transform: [
        { translateX },
        { translateY },
        { rotate: `${rotateDeg}deg` },
      ],
    };
  }, [containerWidth, spec.bobAmplitude, spec.initialPhase, spec.verticalPhase]);

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: 0,
          top: `${spec.topPercent}%`,
          width: spec.badgeSize,
          height: spec.badgeSize,
          borderRadius: spec.badgeSize / 2,
          backgroundColor: config.color,
          alignItems: 'center',
          justifyContent: 'center',
        },
        animatedStyle,
      ]}>
      <MaterialCommunityIcons
        name={config.icon}
        size={iconSize}
        color={config.iconColor}
      />
    </Animated.View>
  );
});

/** Subtle colored circular Pokemon type icons drifting left-to-right behind app content. */
export function FloatingTypesBackground() {
  const [containerWidth, setContainerWidth] = useState(0);
  const reducedMotion = Boolean(useReducedMotion());

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = Math.round(event.nativeEvent.layout.width);
    if (nextWidth > 0 && nextWidth !== containerWidth) {
      setContainerWidth(nextWidth);
    }
  };

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={handleLayout}
      className="absolute inset-0 overflow-hidden opacity-[0.18] dark:opacity-[0.14]">
      {containerWidth > 0 &&
        FLOATING_ICONS.map((spec) => (
          <FloatingTypeGlyph
            key={spec.id}
            spec={spec}
            containerWidth={containerWidth}
            reducedMotion={reducedMotion}
          />
        ))}
    </View>
  );
}
