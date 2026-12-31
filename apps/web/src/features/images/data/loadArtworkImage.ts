import { getImageFormat, imageLimits, ImageLoadError } from '@bindercraft/images';

const HEADER_LENGTH = 12;

export const loadArtworkImage = async (file: File): Promise<ImageBitmap> => {
  if (file.size > imageLimits.original.bytes) throw new ImageLoadError('size');
  const header = new Uint8Array(await file.slice(0, HEADER_LENGTH).arrayBuffer());
  if (!getImageFormat(header)) throw new ImageLoadError('type');

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new ImageLoadError('damaged');
  });
  if (bitmap.width * bitmap.height > imageLimits.original.pixels) {
    bitmap.close();
    throw new ImageLoadError('size');
  }
  return bitmap;
};
