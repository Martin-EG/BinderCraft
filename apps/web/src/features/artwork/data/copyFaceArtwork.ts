import { createId } from '@bindercraft/shared/identity';
import { discardAsset } from '@features/images/data/discardAsset';

import type { FaceDesign } from '../types/design';
import type { FaceArtworkCopy } from '../types/faceArtworkCopy';
import { copyDesignAssets } from './copyDesignAssets';
import { designRepository } from './designRepository';
import { listDesignAssets } from './listDesignAssets';
import { removeFaceDesign } from './removeFaceDesign';

export const copyFaceArtwork = async (
  binderId: string,
  faces: readonly FaceArtworkCopy[],
): Promise<readonly FaceDesign[]> => {
  const targets = new Map(faces.map(({ sourceId, targetId }) => [sourceId, targetId]));
  const copies: FaceDesign[] = [];
  try {
    for (const design of await designRepository.list(binderId)) {
      const faceId = targets.get(design.faceId);
      if (!faceId) continue;
      const copied = await copyDesignAssets(design);
      try {
        copies.push(
          await designRepository.save({ ...copied, faceId, id: createId(), revision: 0 }),
        );
      } catch (error) {
        await Promise.all(listDesignAssets(copied).map(discardAsset));
        throw error;
      }
    }
    return copies;
  } catch (error) {
    await Promise.allSettled(copies.map(removeFaceDesign));
    throw error;
  }
};
