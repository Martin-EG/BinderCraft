import { useEffect, useRef, useState } from 'react';

import { countPixels } from '../data/countPixels';
import { ImageLoadError } from '../data/ImageLoadError';
import { MAX_TOTAL_PIXELS } from '../data/layerLimits';
import { loadArtworkImage } from '../data/loadArtworkImage';
import { releaseImage } from '../data/releaseImage';
import type { ArtworkImage, ImageErrorCode } from '../types/artwork';
import type { EditedLayer } from '../types/layer';

export const useLayerImages = (
  layers: readonly EditedLayer[],
  onOpen: (image: ArtworkImage) => void,
) => {
  const [error, setError] = useState<ImageErrorCode | null>(null);
  const added = useRef<readonly ArtworkImage[]>([]);
  const isActive = useRef(false);

  useEffect(() => {
    const isUsed = (image: ArtworkImage) => layers.some((layer) => layer.image === image);
    added.current.filter((image) => !isUsed(image)).forEach(releaseImage);
    added.current = added.current.filter(isUsed);
  }, [layers]);

  useEffect(() => {
    isActive.current = true;
    return () => {
      isActive.current = false;
      added.current.forEach(releaseImage);
      added.current = [];
    };
  }, []);

  const load = async (file: File): Promise<void> => {
    try {
      const source = await loadArtworkImage(file);
      const image = { file, source, url: URL.createObjectURL(file) };
      const images = [...layers.map((layer) => layer.image), image];
      const isTooLarge = countPixels(images) > MAX_TOTAL_PIXELS;
      if (!isActive.current || isTooLarge) {
        releaseImage(image);
        if (isTooLarge) setError('total');
        return;
      }
      added.current = [...added.current, image];
      onOpen(image);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof ImageLoadError ? loadError.code : 'damaged');
    }
  };

  return { error, load };
};
