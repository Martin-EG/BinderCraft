import { toFaceArtworks } from '@features/artwork/data/toFaceArtworks';
import type { ArtworkSource } from '@features/artwork/types/source';

import type { SharedBinder } from '../types/share';

export const toArtworkSource = ({
  designs,
  previewUrls,
}: Pick<SharedBinder, 'designs' | 'previewUrls'>): ArtworkSource => ({
  loadArtwork: async () => toFaceArtworks(designs, previewUrls),
});
