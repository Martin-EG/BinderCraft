import type { DesignLayer } from '../types/layer';
import { artworkStorage } from './artworkStorage';
import { listImageLayers } from './listImageLayers';

export const downloadOriginals = async (
  layers: readonly DesignLayer[],
): Promise<Record<string, File>> => {
  const assetIds = [...new Set(listImageLayers(layers).map(({ assetId }) => assetId))];
  const files = await Promise.all(
    assetIds.map(async (id) => [id, await artworkStorage.downloadOriginal(id)] as const),
  );
  return Object.fromEntries(files);
};
