import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';
import { useMemo, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { DetailSectionCard } from '@/components/pokemon-detail/detail-shared';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { getPokemonVariantSpriteUrl } from '@/lib/pokeapi';
import type { PokemonFullDetail } from '@/types/pokemon';

const SpriteImage = cssInterop(Image, { className: 'style' });

type GalleryFormCardItem = {
  key: string;
  label: string;
  spriteUrl: string;
  fallbackUrl: string;
  previewUrl: string;
};

function FormPreviewModal({
  item,
  onClose,
}: {
  item: GalleryFormCardItem | null;
  onClose: () => void;
}) {
  const theme = useTheme();
  const [useFallback, setUseFallback] = useState(false);

  if (!item) {
    return null;
  }

  const handleClose = () => {
    setUseFallback(false);
    onClose();
  };

  return (
    <Modal
      transparent
      visible
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}>
      <View className="flex-1 items-center justify-center bg-zinc-950/60 p-4 dark:bg-black/80">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close form preview"
          onPress={handleClose}
          className="absolute inset-0"
        />

        <View className="w-full max-w-[380px] overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
          <View className="flex-row items-center justify-between border-b border-red-700 bg-red-600 px-4 py-3.5 dark:border-red-900 dark:bg-red-700">
            <ThemedText
              numberOfLines={1}
              accessibilityRole="header"
              themeColor="onHeader"
              className="flex-1 text-base font-bold leading-5">
              {item.label}
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close preview"
              hitSlop={8}
              onPress={handleClose}
              className="size-8 cursor-pointer items-center justify-center rounded-lg active:bg-red-700 dark:active:bg-red-800">
              <MaterialCommunityIcons name="close" size={20} color={theme.onHeader} />
            </Pressable>
          </View>

          <View className="items-center justify-center p-5">
            <SpriteImage
              source={{ uri: useFallback ? item.fallbackUrl : item.previewUrl }}
              onError={() => {
                if (!useFallback && item.fallbackUrl && item.fallbackUrl !== item.previewUrl) {
                  setUseFallback(true);
                }
              }}
              contentFit="contain"
              className="size-72 max-w-full"
              accessibilityLabel={item.label}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function FormGalleryCard({
  item,
  onPress,
}: {
  item: GalleryFormCardItem;
  onPress: () => void;
}) {
  const [useFallback, setUseFallback] = useState(false);

  return (
    <View className="w-1/4 p-1 sm:w-1/6 lg:w-[12.5%]">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Preview ${item.label}`}
        onPress={onPress}
        className="h-[84px] cursor-pointer items-center justify-start overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 px-1.5 pb-1 pt-1.5 active:opacity-80 dark:border-zinc-800 dark:bg-zinc-950/60 lg:h-[92px] lg:pt-2">
        <SpriteImage
          source={{ uri: useFallback ? item.fallbackUrl : item.spriteUrl }}
          onError={() => {
            if (!useFallback && item.fallbackUrl && item.fallbackUrl !== item.spriteUrl) {
              setUseFallback(true);
            }
          }}
          contentFit="contain"
          className="size-12 max-w-full lg:size-14"
          accessible={false}
        />
        <ThemedText
          numberOfLines={2}
          ellipsizeMode="tail"
          className="mt-0.5 w-full text-center text-[10px] font-semibold leading-3">
          {item.label}
        </ThemedText>
      </Pressable>
    </View>
  );
}

/** Visual grid of all varieties, gender differences, and cosmetic forms with artwork preview popup. */
export function FormsGallerySection({ detail }: { detail: PokemonFullDetail }) {
  const [previewItem, setPreviewItem] = useState<GalleryFormCardItem | null>(null);

  const cards = useMemo<GalleryFormCardItem[]>(() => {
    const list: GalleryFormCardItem[] = [];
    const defaultVariety = detail.varieties.find((v) => v.isDefault) ?? detail.varieties[0];
    const defaultSpriteFallback =
      detail.sprites.defaultSprite ?? detail.sprites.homeDefault ?? '';
    const hasCosmeticForms = detail.forms.length > 1;
    const hasFemaleFormEntry = detail.forms.some((f) => f.name.endsWith('-female'));

    if (hasCosmeticForms) {
      for (const form of detail.forms) {
        const sprite = form.sprites.defaultSprite ?? form.homeSpriteUrl ?? defaultSpriteFallback;
        list.push({
          key: `form-${form.name}`,
          label: form.label,
          spriteUrl: sprite,
          fallbackUrl: defaultSpriteFallback,
          previewUrl: form.sprites.artworkDefault ?? form.homeSpriteUrl ?? sprite,
        });
      }
    } else if (
      defaultVariety &&
      (detail.varieties.length > 1 || Boolean(detail.sprites.femaleSprite || detail.sprites.homeFemale))
    ) {
      const sprite = detail.sprites.defaultSprite ?? defaultVariety.fallbackSpriteUrl;
      list.push({
        key: `var-${defaultVariety.slug}`,
        label:
          detail.sprites.femaleSprite || detail.sprites.homeFemale
            ? `${detail.name} (M)`
            : defaultVariety.label,
        spriteUrl: sprite,
        fallbackUrl: defaultSpriteFallback,
        previewUrl: detail.sprites.artworkDefault ?? sprite,
      });
    }

    const femaleSprite = detail.sprites.femaleSprite ?? detail.sprites.homeFemale;
    if (femaleSprite && !hasFemaleFormEntry) {
      list.push({
        key: `female-${detail.speciesId}`,
        label: `${detail.name} (F)`,
        spriteUrl: femaleSprite,
        fallbackUrl: defaultSpriteFallback,
        previewUrl: detail.sprites.homeFemale ?? femaleSprite,
      });
    }

    for (const variety of detail.varieties) {
      if (variety.isDefault) {
        continue;
      }
      list.push({
        key: `var-${variety.slug}`,
        label: variety.label,
        spriteUrl: variety.fallbackSpriteUrl,
        fallbackUrl: defaultSpriteFallback,
        previewUrl: getPokemonVariantSpriteUrl(
          `other/official-artwork/${variety.pokemonId}.png`
        ),
      });
    }

    return list;
  }, [detail]);

  if (cards.length <= 1) {
    return null;
  }

  return (
    <DetailSectionCard title={`Forms (${cards.length})`}>
      <View className="flex-row flex-wrap -m-1">
        {cards.map((item) => (
          <FormGalleryCard
            key={item.key}
            item={item}
            onPress={() => setPreviewItem(item)}
          />
        ))}
      </View>

      <FormPreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </DetailSectionCard>
  );
}
