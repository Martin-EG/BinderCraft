import { toFaceArtworks } from '@features/artwork/data/toFaceArtworks';
import type { BinderSource } from '@features/binder/types/source';

import type { SharedBinder } from '../types/share';

export const toBinderSource = ({
  cards,
  designs,
  previewUrls,
}: SharedBinder): BinderSource => ({
  loadArtwork: async () => toFaceArtworks(designs, previewUrls),
  loadCards: async () => [...cards],
  loadPhotoUrls: async () => previewUrls,
});
