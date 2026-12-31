import type { ImageBytes, ImageFormat, ImageSize } from '../types/image';
import { readJpegSize } from './readJpegSize';
import { readPngSize } from './readPngSize';
import { readWebpSize } from './readWebpSize';

const readers: Readonly<Record<ImageFormat, (bytes: ImageBytes) => ImageSize | null>> = {
  jpeg: readJpegSize,
  png: readPngSize,
  webp: readWebpSize,
};

export const readImageSize = (
  bytes: ImageBytes,
  format: ImageFormat,
): ImageSize | null => {
  const size = readers[format](bytes);
  return size && size.width > 0 && size.height > 0 ? size : null;
};
