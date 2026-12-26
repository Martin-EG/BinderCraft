import { useMemo } from 'react';
import type { Texture } from 'three';

import { getCardTone } from '@features/cards/data/getCardTone';
import { useCardImageUrls } from '@features/cards/hooks/useCardImageUrls';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';
import { useCardName } from '@features/cards/hooks/useCardName';

import { drawCard } from '../data/drawCard';
import { useArtworkTexture } from './useArtworkTexture';
import { useCanvasTexture } from './useCanvasTexture';
import { useSceneColors } from './useSceneColors';

export const useCardTexture = (cardId: string): Texture => {
  const colors = useSceneColors();
  const name = useCardName()(cardId);
  const { urls: imageUrls } = useCardImageUrls(useCardLookup()(cardId));
  const canvas = useMemo(
    () => drawCard(name, getCardTone(cardId), colors),
    [cardId, colors, name],
  );
  const drawnTexture = useCanvasTexture(canvas);
  return useArtworkTexture(imageUrls?.large ?? null) ?? drawnTexture;
};
