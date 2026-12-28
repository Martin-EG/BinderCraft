import { getImageFormat } from './getImageFormat';
import { ImageLoadError } from './ImageLoadError';

const MAX_BYTES = 30 * 1024 * 1024;
const MAX_PIXELS = 60_000_000;
const HEADER_LENGTH = 12;

export const loadArtworkImage = async (file: File): Promise<ImageBitmap> => {
  if (file.size > MAX_BYTES) throw new ImageLoadError('size');
  const header = new Uint8Array(await file.slice(0, HEADER_LENGTH).arrayBuffer());
  if (!getImageFormat(header)) throw new ImageLoadError('type');

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new ImageLoadError('damaged');
  });
  if (bitmap.width * bitmap.height > MAX_PIXELS) {
    bitmap.close();
    throw new ImageLoadError('size');
  }
  return bitmap;
};
