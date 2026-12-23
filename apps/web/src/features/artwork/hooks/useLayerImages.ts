import { useEffect, useRef, useState } from 'react';

import { ImageLoadError } from '@features/images/data/ImageLoadError';
import { loadArtworkImage } from '@features/images/data/loadArtworkImage';
import { releaseImage } from '@features/images/data/releaseImage';
import type { ArtworkImage, ImageErrorCode } from '@features/images/types/image';

import { alignResult } from '../data/alignResult';
import { countPixels } from '../data/countPixels';
import { MAX_TOTAL_PIXELS } from '../data/layerLimits';
import { listImageLayers } from '../data/listImageLayers';
import type { PagePicture } from '../types/artPrompt';
import type { EditedLayer, LayerSettings } from '../types/layer';

const listImages = (layers: readonly EditedLayer[]): ArtworkImage[] =>
  listImageLayers(layers).map(({ image }) => image);

export const useLayerImages = (
  layers: readonly EditedLayer[],
  onOpen: (image: ArtworkImage, placement?: Partial<LayerSettings>) => void,
  retainedLayers: readonly EditedLayer[] = layers,
) => {
  const [error, setError] = useState<ImageErrorCode | null>(null);
  const added = useRef<readonly ArtworkImage[]>([]);
  const isActive = useRef(false);

  useEffect(() => {
    const used = listImages(retainedLayers);
    const isUsed = (image: ArtworkImage) => used.includes(image);
    added.current.filter((image) => !isUsed(image)).forEach(releaseImage);
    added.current = added.current.filter(isUsed);
  }, [retainedLayers]);

  useEffect(() => {
    isActive.current = true;
    return () => {
      isActive.current = false;
      added.current.forEach(releaseImage);
      added.current = [];
    };
  }, []);

  const load = async (file: File, picture?: PagePicture): Promise<boolean> => {
    try {
      const source = await loadArtworkImage(file);
      const image = { file, source, url: URL.createObjectURL(file) };
      const images = [...listImages(layers), image];
      const isTooLarge = countPixels(images) > MAX_TOTAL_PIXELS;
      const placement =
        picture && !isTooLarge ? await alignResult(picture, source) : undefined;
      if (!isActive.current || isTooLarge) {
        releaseImage(image);
        if (isTooLarge) setError('total');
        return false;
      }
      added.current = [...added.current, image];
      onOpen(image, placement);
      setError(null);
      return true;
    } catch (loadError) {
      setError(loadError instanceof ImageLoadError ? loadError.code : 'damaged');
      return false;
    }
  };

  return { error, load };
};
