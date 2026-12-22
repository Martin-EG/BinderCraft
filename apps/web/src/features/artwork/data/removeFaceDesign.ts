import type { FaceDesign } from '../types/design';
import { artworkStorage } from './artworkStorage';
import { designRepository } from './designRepository';

export const removeFaceDesign = async ({
  assetId,
  faceId,
}: FaceDesign): Promise<void> => {
  await designRepository.remove(faceId);
  await artworkStorage.remove([assetId]);
};
