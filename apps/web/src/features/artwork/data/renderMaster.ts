import type { CropPlan } from '@bindercraft/geometry';

import type { RenderedLayer } from '../types/layer';
import { clipToPockets } from './clipToPockets';
import { drawLayer } from './drawLayer';

export const renderMaster = (
  layers: readonly RenderedLayer[],
  { masterMm, masterPixels, windows }: CropPlan,
): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = masterPixels.width;
  canvas.height = masterPixels.height;
  const context = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!context) throw new Error('Canvas is unavailable');
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = 'high';
  layers.forEach((layer) => {
    context.save();
    clipToPockets(context, layer, windows);
    drawLayer(context, layer, masterMm);
    context.restore();
  });
  return canvas;
};
