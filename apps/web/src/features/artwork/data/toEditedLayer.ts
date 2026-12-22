import type { ArtworkImage } from '../types/artwork';
import type { DesignImageLayer, EditedImageLayer } from '../types/layer';

export const toEditedLayer = (
  { id, isLocked, isVisible, name, opacity, rotation, scale, x, y }: DesignImageLayer,
  image: ArtworkImage,
): EditedImageLayer => ({
  id,
  image,
  isLocked,
  isVisible,
  kind: 'image',
  name,
  opacity,
  rotation,
  scale,
  x,
  y,
});
