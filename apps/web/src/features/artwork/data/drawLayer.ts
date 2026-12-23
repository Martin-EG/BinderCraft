import type { SizeMm } from '@bindercraft/geometry';

import type { RenderedLayer } from '../types/layer';
import { drawImageLayer } from './drawImageLayer';
import { drawText } from './drawText';
import { getPlacedBounds } from './getPlacedBounds';

export const drawLayer = (
  context: CanvasRenderingContext2D,
  layer: RenderedLayer,
  artboard: SizeMm,
): void => {
  const { height: canvasHeight, width: canvasWidth } = context.canvas;
  const scaleX = canvasWidth / artboard.width;
  const scaleY = canvasHeight / artboard.height;
  const bounds = getPlacedBounds(layer, artboard);
  const width = bounds.width * scaleX;
  const height = bounds.height * scaleY;

  context.save();
  context.globalAlpha = layer.opacity / 100;
  if (layer.kind === 'fill') {
    context.fillStyle = layer.color;
    context.fillRect(0, 0, canvasWidth, canvasHeight);
  } else {
    context.translate(bounds.x * scaleX + width / 2, bounds.y * scaleY + height / 2);
    context.rotate((layer.rotation * Math.PI) / 180);
    if (layer.kind === 'text') drawText(context, layer, width);
    else drawImageLayer(context, layer, artboard);
  }
  context.restore();
};
