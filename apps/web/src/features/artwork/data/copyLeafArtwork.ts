import type { BinderLeaf } from '@bindercraft/domain';
import { createId } from '@bindercraft/shared/identity';
import { discardAsset } from '@features/images/data/discardAsset';

import type { LeafArtworkCopy } from '../types/leafArtwork';
import { copyDesignAssets } from './copyDesignAssets';
import { designRepository } from './designRepository';
import { listDesignAssets } from './listDesignAssets';

const listFaceIds = (leaves: readonly BinderLeaf[]): string[] =>
  leaves.flatMap(({ back, front }) => [front.id, back.id]);

export const copyLeafArtwork = async ({
  binderId,
  copies,
  sources,
}: LeafArtworkCopy): Promise<void> => {
  const sourceFaceIds = listFaceIds(sources);
  const copyFaceIds = listFaceIds(copies);

  for (const design of await designRepository.list(binderId)) {
    const faceId = copyFaceIds[sourceFaceIds.indexOf(design.faceId)];
    if (faceId) {
      const copied = await copyDesignAssets(design);
      try {
        await designRepository.save({ ...copied, faceId, id: createId(), revision: 0 });
      } catch (error) {
        await Promise.all(listDesignAssets(copied).map(discardAsset));
        throw error;
      }
    }
  }
};
