import type { FaceArtwork } from '../types/design';
import { artworkStorage } from './artworkStorage';
import { designRepository } from './designRepository';

export const loadBinderArtwork = async (binderId: string): Promise<FaceArtwork[]> => {
  const designs = await designRepository.list(binderId);
  const urls = await artworkStorage.getPreviewUrls(designs.map(({ assetId }) => assetId));
  return designs.map((design) => {
    const previewUrl = urls[design.assetId];
    if (!previewUrl) throw new Error('Artwork preview is missing');
    return { design, previewUrl };
  });
};
