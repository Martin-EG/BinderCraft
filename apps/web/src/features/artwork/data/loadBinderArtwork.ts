import type { FaceArtwork } from '../types/design';
import { artworkStorage } from './artworkStorage';
import { designRepository } from './designRepository';
import { toFaceArtworks } from './toFaceArtworks';

export const loadBinderArtwork = async (binderId: string): Promise<FaceArtwork[]> => {
  const designs = await designRepository.list(binderId);
  const urls = await artworkStorage.getPreviewUrls(designs.map(({ assetId }) => assetId));
  return toFaceArtworks(designs, urls);
};
