import type { ArtPromptSettings, PagePicture, PromptLayout } from '../types/artPrompt';
import { createArtPrompt } from './createArtPrompt';
import { createPagePicturePrompt } from './createPagePicturePrompt';
import { createReferencePrompt } from './createReferencePrompt';
import { createScenePrompt } from './createScenePrompt';

export const createPromptText = (
  layout: PromptLayout,
  picture: PagePicture | null,
  settings: ArtPromptSettings,
): string => {
  const { extent } = settings;
  if (extent === 'original') return createScenePrompt(layout, settings);
  if (extent === 'reference') {
    return picture
      ? createReferencePrompt(picture, settings)
      : createArtPrompt(layout, { ...settings, extent: 'scenery' });
  }
  const cardSettings = { ...settings, extent };
  return picture
    ? createPagePicturePrompt(picture, cardSettings)
    : createArtPrompt(layout, cardSettings);
};
