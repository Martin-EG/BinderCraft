import { useCallback, useEffect, useRef, useState } from 'react';

import { ImageLoadError } from '../data/ImageLoadError';
import { loadArtworkImage } from '../data/loadArtworkImage';
import type { ArtworkImage, ImageErrorCode } from '../types/artwork';

export const useArtworkImage = (initialFile: File | null = null) => {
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

  const load = useCallback(async (file: File): Promise<void> => {
    latestRequest.current += 1;
    const request = latestRequest.current;
    try {
      const source = await loadArtworkImage(file);
      if (request !== latestRequest.current) {
        source.close();
        return;
      }
      setImage({ file, source, url: URL.createObjectURL(file) });
      setError(null);
    } catch (loadError) {
      if (request !== latestRequest.current) return;
      setError(loadError instanceof ImageLoadError ? loadError.code : 'damaged');
    }
  }, []);

  useEffect(() => {
    if (initialFile) void Promise.resolve(initialFile).then(load);
  }, [initialFile, load]);

  return { error, image, load };
};
