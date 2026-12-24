import { useState } from 'react';

import type { PageFace } from '@bindercraft/domain';
import { getPocketNumber } from '@bindercraft/domain';
import { useCardImageUrls } from '@features/cards/hooks/useCardImageUrls';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';

import { createArtPrompt } from '../data/createArtPrompt';
import { createPagePicturePrompt } from '../data/createPagePicturePrompt';
import { createSceneryPrompt } from '../data/createSceneryPrompt';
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
  const picture = getPagePicture(layout, settings.cardPocket, urls?.large ?? null);

  const getText = () => {
    if (!layout) return '';
    if (!picture) return createArtPrompt(layout, settings);
    return settings.extent === 'scenery'
      ? createSceneryPrompt(picture, settings)
      : createPagePicturePrompt(picture, settings);
  };

  return {
    change: (changes: Partial<ArtPromptSettings>) =>
      setSettings((current) => ({ ...current, ...changes })),
    insertCount: layout?.inserts.length ?? 0,
    picture,
    settings,
    text: getText(),
  };
};
