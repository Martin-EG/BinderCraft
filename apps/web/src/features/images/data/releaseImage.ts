import type { ArtworkImage } from '../types/image';

export const releaseImage = ({ source, url }: ArtworkImage): void => {
  source.close();
  URL.revokeObjectURL(url);
};
