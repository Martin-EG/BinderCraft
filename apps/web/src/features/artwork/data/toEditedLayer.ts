import type { ArtworkImage } from '@features/images/types/image';

import type { DesignImageLayer, EditedImageLayer } from '../types/layer';

export const toEditedLayer = (
  layer: DesignImageLayer,
  image: ArtworkImage,
): EditedImageLayer => ({
  id: layer.id,
  image,
  isLocked: layer.isLocked,
  isVisible: layer.isVisible,
  kind: 'image',
  mask: layer.mask,
  maskX: layer.maskX,
  maskY: layer.maskY,
  maskZoom: layer.maskZoom,
  name: layer.name,
  opacity: layer.opacity,
  pockets: layer.pockets,
  rotation: layer.rotation,
  scale: layer.scale,
  x: layer.x,
  y: layer.y,
});
