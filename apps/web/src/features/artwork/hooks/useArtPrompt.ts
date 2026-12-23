import { useState } from 'react';

import type { PageFace } from '@bindercraft/domain';

import { createArtPrompt } from '../data/createArtPrompt';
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
  const layout = getPromptLayout({ face, gapMode, geometry, plan });

  return {
    change: (changes: Partial<ArtPromptSettings>) =>
      setSettings((current) => ({ ...current, ...changes })),
    insertCount: layout?.inserts.length ?? 0,
    settings,
    text: layout ? createArtPrompt(layout, settings) : '',
  };
};
