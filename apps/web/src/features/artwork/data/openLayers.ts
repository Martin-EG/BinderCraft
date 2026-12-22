import type { ArtworkImage } from '../types/artwork';
import type { DesignFiles } from '../types/design';
import type { EditedLayer } from '../types/layer';
import { loadArtworkImage } from './loadArtworkImage';
import { releaseImage } from './releaseImage';
import { toEditedLayer } from './toEditedLayer';

interface OpenedImages {
  readonly layers: readonly EditedLayer[];
  readonly release: () => void;
}

export const openLayers = async ({
  layers,
  originals,
}: Pick<DesignFiles, 'layers' | 'originals'>): Promise<OpenedImages> => {
  const images: Record<string, ArtworkImage> = {};
  const release = () => Object.values(images).forEach(releaseImage);

  try {
    // Large images are decoded one at a time to limit memory use.
    for (const [assetId, file] of Object.entries(originals)) {
      const source = await loadArtworkImage(file);
      images[assetId] = { file, source, url: URL.createObjectURL(file) };
    }
    const opened = layers.map((layer) => {
      if (layer.kind !== 'image') return layer;
      const image = images[layer.assetId];
      if (!image) throw new Error('A layer image is missing');
      return toEditedLayer(layer, image);
    });
    return { layers: opened, release };
  } catch (error) {
    release();
    throw error;
  }
};
