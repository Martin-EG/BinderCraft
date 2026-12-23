import { artworkStorage } from '@features/images/data/artworkStorage';

import type { FaceDesign } from '../types/design';
import { designRepository } from './designRepository';
import { listDesignAssets } from './listDesignAssets';

export const removeFaceDesign = async (design: FaceDesign): Promise<void> => {
  await designRepository.remove(design.id);
  await artworkStorage.remove(listDesignAssets(design));
};
