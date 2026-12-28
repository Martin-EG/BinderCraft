import type { ImageBytes, ImageFormat } from '../../types/image';
import { getImageFormat } from '../getImageFormat';
import { ImageLoadError } from '../ImageLoadError';
import { removeJpegMetadata } from './removeJpegMetadata';
import { removePngMetadata } from './removePngMetadata';
import { removeWebpMetadata } from './removeWebpMetadata';

const removers: Readonly<Record<ImageFormat, (bytes: ImageBytes) => ImageBytes[]>> = {
  jpeg: removeJpegMetadata,
  png: removePngMetadata,
  webp: removeWebpMetadata,
};

export const removeMetadata = async (file: Blob): Promise<Blob> => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const format = getImageFormat(bytes);
  if (!format) throw new ImageLoadError('type');
  return new Blob(removers[format](bytes), { type: file.type });
};
