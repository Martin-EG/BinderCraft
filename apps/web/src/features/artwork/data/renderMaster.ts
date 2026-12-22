import type { ArtworkFraming, CropPlan } from '@bindercraft/geometry';
import { getCoverRect } from '@bindercraft/geometry';

export const renderMaster = (
  source: ImageBitmap | HTMLCanvasElement,
  { masterMm, masterPixels }: CropPlan,
  framing: ArtworkFraming,
): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = masterPixels.width;
  canvas.height = masterPixels.height;
  const context = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!context) throw new Error('Canvas is unavailable');

  const rect = getCoverRect(source, masterMm, framing);
  const scaleX = masterPixels.width / masterMm.width;
  const scaleY = masterPixels.height / masterMm.height;
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    source,
    rect.x * scaleX,
    rect.y * scaleY,
    rect.width * scaleX,
    rect.height * scaleY,
  );
  return canvas;
};
