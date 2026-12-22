import { getCoverRect } from '@bindercraft/geometry';
import { toArtworkFraming } from '@features/artwork/data/toArtworkFraming';
import type { FramingPercent } from '@features/artwork/types/artwork';
import { cardSize } from '@features/viewer/data/cardSize';

const PIXELS_PER_MM = 14;

export const renderCardPhoto = (
  source: ImageBitmap,
  framing: FramingPercent,
): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = cardSize.width * PIXELS_PER_MM;
  canvas.height = cardSize.height * PIXELS_PER_MM;
  const context = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!context) throw new Error('Canvas is unavailable');
  const { height, width, x, y } = getCoverRect(
    source,
    { width: canvas.width, height: canvas.height },
    toArtworkFraming(framing),
  );
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, x, y, width, height);
  return canvas;
};
