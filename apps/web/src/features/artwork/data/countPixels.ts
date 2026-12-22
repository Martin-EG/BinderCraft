import type { ArtworkImage } from '../types/artwork';

export const countPixels = (images: readonly ArtworkImage[]): number =>
  [...new Set(images)].reduce(
    (total, { source }) => total + source.width * source.height,
    0,
  );
