import type { Binder } from '@bindercraft/domain';
import { createId } from '@features/binder/data/createId';

import { artworkStorage } from './artworkStorage';
import { designRepository } from './designRepository';
import { discardAsset } from './discardAsset';

const listFaceIds = ({ leaves }: Binder): string[] =>
  leaves.flatMap(({ back, front }) => [front.id, back.id]);

export const copyBinderArtwork = async (source: Binder, copy: Binder): Promise<void> => {
  const sourceFaceIds = listFaceIds(source);
  const copyFaceIds = listFaceIds(copy);

  for (const design of await designRepository.list(source.id)) {
    const faceId = copyFaceIds[sourceFaceIds.indexOf(design.faceId)];
    if (faceId) {
      const assetId = createId();
      try {
        await artworkStorage.copy(design.assetId, assetId);
        await designRepository.save({
          ...design,
          assetId,
          faceId,
          id: createId(),
          revision: 0,
        });
      } catch (error) {
        await discardAsset(assetId);
        throw error;
      }
    }
  }
};
