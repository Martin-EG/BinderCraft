import type { CropPlan } from '@bindercraft/geometry';

import type { RenderedLayer } from '../types/layer';
import { drawLayer } from './drawLayer';

export const renderMaster = (
  layers: readonly RenderedLayer[],
  { masterMm, masterPixels }: Pick<CropPlan, 'masterMm' | 'masterPixels'>,
): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = masterPixels.width;
  canvas.height = masterPixels.height;
  const context = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!context) throw new Error('Canvas is unavailable');
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = 'high';
  layers.forEach((layer) => drawLayer(context, layer, masterMm));
  return canvas;
};
