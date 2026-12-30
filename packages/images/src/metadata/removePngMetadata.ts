import { getCrc32 } from '@bindercraft/print/checksum';

import { listPngChunks } from '../format/listPngChunks';
import type { ImageBytes } from '../types/image';
import { createOrientationExif } from './createOrientationExif';
import { readOrientation } from './readOrientation';

const SIGNATURE_LENGTH = 8;
const CHUNK_HEADER_LENGTH = 8;
const CHECKSUM_LENGTH = 4;
const PICTURE_CHUNKS = new Set([
  'IHDR',
  'PLTE',
  'IDAT',
  'IEND',
  'bKGD',
  'cHRM',
  'cICP',
  'cLLI',
  'gAMA',
  'iCCP',
  'mDCV',
  'pHYs',
  'sBIT',
  'sRGB',
  'tRNS',
]);

const createExifChunk = (orientation: number): ImageBytes => {
  const exif = createOrientationExif(orientation);
  const contentEnd = CHUNK_HEADER_LENGTH + exif.length;
  const chunk = new Uint8Array(contentEnd + CHECKSUM_LENGTH);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, exif.length);
  chunk.set(new TextEncoder().encode('eXIf'), 4);
  chunk.set(exif, CHUNK_HEADER_LENGTH);
  view.setUint32(contentEnd, getCrc32(chunk.subarray(4, contentEnd)));
  return chunk;
};

export const removePngMetadata = (bytes: ImageBytes): ImageBytes[] => {
  const chunks = listPngChunks(bytes);
  const exif = chunks.findLast(({ type }) => type === 'eXIf');
  const orientation = exif
    ? readOrientation(exif.content.subarray(CHUNK_HEADER_LENGTH, -CHECKSUM_LENGTH))
    : 1;
  const [header, ...rest] = chunks
    .filter(({ type }) => PICTURE_CHUNKS.has(type))
    .map(({ content }) => content);
  return [
    bytes.subarray(0, SIGNATURE_LENGTH),
    ...(header ? [header] : []),
    ...(orientation === 1 ? [] : [createExifChunk(orientation)]),
    ...rest,
  ];
};
