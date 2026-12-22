import { designRepository } from '@features/artwork/data/designRepository';
import { discardAsset } from '@features/artwork/data/discardAsset';

import { binderRepository } from './binderRepository';

export const removeBinderWithArtwork = async (binderId: string): Promise<void> => {
  const designs = await designRepository.list(binderId);
  await binderRepository.remove(binderId);
  await Promise.all(designs.map(({ assetId }) => discardAsset(assetId)));
};
