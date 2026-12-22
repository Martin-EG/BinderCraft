import type { CropPlan } from '@bindercraft/geometry';

import type { RenderedLayer } from '../types/layer';
import { getLayerBounds } from './getLayerBounds';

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

  const scaleX = masterPixels.width / masterMm.width;
  const scaleY = masterPixels.height / masterMm.height;
  layers.forEach(({ image: { source }, opacity, rotation, ...placement }) => {
    const bounds = getLayerBounds(source, masterMm, placement);
    const width = bounds.width * scaleX;
    const height = bounds.height * scaleY;
    context.save();
    context.globalAlpha = opacity / 100;
    context.translate(bounds.x * scaleX + width / 2, bounds.y * scaleY + height / 2);
    context.rotate((rotation * Math.PI) / 180);
    context.drawImage(source, -width / 2, -height / 2, width, height);
    context.restore();
  });
  return canvas;
};
