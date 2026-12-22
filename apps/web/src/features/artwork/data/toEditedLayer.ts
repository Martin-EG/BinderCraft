import type { ArtworkImage } from '../types/artwork';
import type { DesignLayer, EditedLayer } from '../types/layer';

export const toEditedLayer = (
  { id, isLocked, isVisible, name, opacity, rotation, scale, x, y }: DesignLayer,
  image: ArtworkImage,
): EditedLayer => ({
  id,
  image,
  isLocked,
  isVisible,
  name,
  opacity,
  rotation,
  scale,
  x,
  y,
});
