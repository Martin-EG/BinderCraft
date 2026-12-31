import type { ImageBytes, ImageFormat } from '../types/image';
import { removeJpegMetadata } from './removeJpegMetadata';
import { removePngMetadata } from './removePngMetadata';
import { removeWebpMetadata } from './removeWebpMetadata';

const removers: Readonly<Record<ImageFormat, (bytes: ImageBytes) => ImageBytes[]>> = {
  jpeg: removeJpegMetadata,
  png: removePngMetadata,
  webp: removeWebpMetadata,
};

// The parts point into the file instead of copying it.
export const listCleanParts = (bytes: ImageBytes, format: ImageFormat): ImageBytes[] =>
  removers[format](bytes);
