import type { PixelRect } from '@bindercraft/geometry';
import type { FileBytes } from '@bindercraft/print';
import { readPngSize, setPngResolution } from '@bindercraft/print';

export const encodePng = async (
  master: HTMLCanvasElement,
  { bottom, left, right, top }: PixelRect,
  ppi: number,
): Promise<FileBytes> => {
  const width = right - left;
  const height = bottom - top;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!context) throw new Error('Canvas is unavailable');
  context.drawImage(master, left, top, width, height, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
  if (!blob) throw new Error('PNG encoding failed');
  const png = setPngResolution(new Uint8Array(await blob.arrayBuffer()), ppi);
  const size = readPngSize(png);
  if (size.width !== width || size.height !== height) {
    throw new Error('PNG dimensions do not match the crop');
  }
  return png;
};
