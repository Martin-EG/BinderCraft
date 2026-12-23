import type { CardSource } from '@features/cards/types/source';

import type { SharedBinder } from '../types/share';

export const toCardSource = ({
  cards,
  previewUrls,
}: Pick<SharedBinder, 'cards' | 'previewUrls'>): CardSource => ({
  loadCards: async () => [...cards],
  loadPhotoUrls: async () => previewUrls,
});
