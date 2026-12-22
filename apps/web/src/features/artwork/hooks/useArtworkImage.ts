import { useEffect, useRef, useState } from 'react';

import { ImageLoadError } from '../data/ImageLoadError';
import { loadArtworkImage } from '../data/loadArtworkImage';
import type { ArtworkImage, ImageErrorCode } from '../types/artwork';

export const useArtworkImage = () => {
  const [image, setImage] = useState<ArtworkImage | null>(null);
  const [error, setError] = useState<ImageErrorCode | null>(null);
  const latestRequest = useRef(0);

  useEffect(
    () => () => {
      if (!image) return;
      image.source.close();
      URL.revokeObjectURL(image.url);
    },
    [image],
  );

  const load = async (file: File): Promise<void> => {
    latestRequest.current += 1;
    const request = latestRequest.current;
    try {
      const source = await loadArtworkImage(file);
      if (request !== latestRequest.current) {
        source.close();
        return;
      }
      setImage({ source, url: URL.createObjectURL(file) });
      setError(null);
    } catch (loadError) {
      if (request !== latestRequest.current) return;
      setError(loadError instanceof ImageLoadError ? loadError.code : 'damaged');
    }
  };

  return { error, image, load };
};
