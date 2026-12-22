import { createId } from '@features/binder/data/createId';

import type { FaceDesign } from '../types/design';
import { artworkStorage } from './artworkStorage';
import { discardAsset } from './discardAsset';
import { listDesignAssets } from './listDesignAssets';

export const copyDesignAssets = async (design: FaceDesign): Promise<FaceDesign> => {
  const newIds = new Map(listDesignAssets(design).map((id) => [id, createId()]));
  const getNewId = (id: string): string => newIds.get(id) ?? id;

  try {
    for (const [id, newId] of newIds) {
      const hasOriginal = !design.layers || id !== design.assetId;
      if (hasOriginal) await artworkStorage.copy(id, newId);
      else await artworkStorage.copyPreview(id, newId);
    }
  } catch (error) {
    await Promise.all([...newIds.values()].map(discardAsset));
    throw error;
  }

  return {
    ...design,
    assetId: getNewId(design.assetId),
    layers:
      design.layers?.map((layer) =>
        layer.kind === 'image' ? { ...layer, assetId: getNewId(layer.assetId) } : layer,
      ) ?? null,
  };
};
