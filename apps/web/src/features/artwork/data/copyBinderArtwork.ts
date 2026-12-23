import type { Binder } from '@bindercraft/domain';
import { createId } from '@bindercraft/shared/identity';
import { discardAsset } from '@features/images/data/discardAsset';

import { copyDesignAssets } from './copyDesignAssets';
import { designRepository } from './designRepository';
import { listDesignAssets } from './listDesignAssets';

const listFaceIds = ({ leaves }: Binder): string[] =>
  leaves.flatMap(({ back, front }) => [front.id, back.id]);

export const copyBinderArtwork = async (source: Binder, copy: Binder): Promise<void> => {
  const sourceFaceIds = listFaceIds(source);
  const copyFaceIds = listFaceIds(copy);

  for (const design of await designRepository.list(source.id)) {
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
