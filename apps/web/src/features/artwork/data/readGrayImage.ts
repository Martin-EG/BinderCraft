import type { GrayImage, ImageArea } from '../types/alignment';

const CHANNELS = 4;

export const readGrayImage = (
  source: CanvasImageSource,
  area: ImageArea,
  size: { readonly height: number; readonly width: number },
): GrayImage => {
  const width = Math.max(1, Math.round(size.width));
  const height = Math.max(1, Math.round(size.height));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas is unavailable');
  // The page picture is white behind transparent parts of a card.
  context.fillStyle = 'white';
  context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    source,
    area.left,
    area.top,
    area.width,
    area.height,
    0,
    0,
    width,
    height,
  );

  const { data } = context.getImageData(0, 0, width, height);
  const pixels = Float32Array.from({ length: width * height }, (_, index) => {
    const start = index * CHANNELS;
    const [red = 0, green = 0, blue = 0] = data.subarray(start, start + CHANNELS);
    return red * 0.299 + green * 0.587 + blue * 0.114;
  });
  return { height, pixels, width };
};
