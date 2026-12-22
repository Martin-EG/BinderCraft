import type { FaceDesign } from '../types/design';
import { artworkStorage } from './artworkStorage';
import { designRepository } from './designRepository';

export const removeFaceDesign = async ({ assetId, id }: FaceDesign): Promise<void> => {
  await designRepository.remove(id);
  await artworkStorage.remove([assetId]);
};
