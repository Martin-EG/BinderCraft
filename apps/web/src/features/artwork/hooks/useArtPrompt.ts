import { useState } from 'react';

import type { PageFace } from '@bindercraft/domain';
import { getPocketNumber } from '@bindercraft/domain';
import { useCardImageUrls } from '@features/cards/hooks/useCardImageUrls';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';

import { createPromptText } from '../data/createPromptText';
import { getPagePicture } from '../data/getPagePicture';
import { getPromptLayout } from '../data/getPromptLayout';
import type { ArtPromptSettings } from '../types/artPrompt';
import type { useStudio } from './useStudio';

type PromptStudio = Pick<ReturnType<typeof useStudio>, 'gapMode' | 'geometry' | 'plan'>;

export const useArtPrompt = (
  face: PageFace,
  { gapMode, geometry, plan }: PromptStudio,
  firstCardPocket: number | null,
) => {
  const [settings, setSettings] = useState<ArtPromptSettings>({
    cardPocket: firstCardPocket,
    direction: 'faithful',
    extent: 'artwork',
    scene: '',
  });
  const findCard = useCardLookup();
  const placement = face.placements.find(
    ({ position }) => getPocketNumber(geometry, position) === settings.cardPocket,
  );
  const { urls } = useCardImageUrls(placement ? findCard(placement.cardId) : null);
  const layout = getPromptLayout({ face, gapMode, geometry, plan });
  const picture =
    settings.extent === 'original'
      ? null
      : getPagePicture(layout, settings.cardPocket, urls?.large ?? null);

  return {
    change: (changes: Partial<ArtPromptSettings>) =>
      setSettings((current) => ({ ...current, ...changes })),
    insertCount: layout?.inserts.length ?? 0,
    picture,
    settings,
    text: layout ? createPromptText(layout, picture, settings) : '',
  };
};
