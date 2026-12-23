import type { SizeMm } from '@bindercraft/geometry';

import type { RenderedImageLayer } from '../types/layer';
import { getMaskedBounds } from './getMaskedBounds';
import { getMaskPoints } from './getMaskPoints';

// The canvas origin is the center of the layer.
export const drawImageLayer = (
  context: CanvasRenderingContext2D,
  layer: RenderedImageLayer,
  artboard: SizeMm,
): void => {
  const scaleX = context.canvas.width / artboard.width;
  const scaleY = context.canvas.height / artboard.height;
  const { box, image } = getMaskedBounds(layer.image.source, artboard, layer);
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  if (layer.mask !== 'none') {
    context.beginPath();
    getMaskPoints(layer.mask, box).forEach(({ x, y }) =>
      context.lineTo((x - 0.5) * box.width * scaleX, (y - 0.5) * box.height * scaleY),
    );
    context.clip();
  }
  context.drawImage(
    layer.image.source,
    (image.x - center.x) * scaleX,
    (image.y - center.y) * scaleY,
    image.width * scaleX,
    image.height * scaleY,
  );
};
