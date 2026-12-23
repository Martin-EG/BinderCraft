import { designRepository } from '@features/artwork/data/designRepository';
import { listDesignAssets } from '@features/artwork/data/listDesignAssets';
import { discardAsset } from '@features/images/data/discardAsset';

import { binderRepository } from './binderRepository';

export const removeBinderWithArtwork = async (binderId: string): Promise<void> => {
  const designs = await designRepository.list(binderId);
  await binderRepository.remove(binderId);
  await Promise.all(designs.flatMap(listDesignAssets).map(discardAsset));
};
