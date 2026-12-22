import type { ArtworkImage } from '../types/artwork';

export const releaseImage = ({ source, url }: ArtworkImage): void => {
  source.close();
  URL.revokeObjectURL(url);
};
