import { getCrc32 } from '@bindercraft/print/checksum';

import type { ImageBytes } from '../../types/image';
import { readAscii } from '../readAscii';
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
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: ImageBytes[] = [];
  let orientation = 1;
  let offset = SIGNATURE_LENGTH;
  while (offset + CHUNK_HEADER_LENGTH <= bytes.length) {
    const type = readAscii(bytes, offset + 4, offset + CHUNK_HEADER_LENGTH);
    const contentStart = offset + CHUNK_HEADER_LENGTH;
    const contentEnd = contentStart + view.getUint32(offset);
    const end = contentEnd + CHECKSUM_LENGTH;
    if (PICTURE_CHUNKS.has(type)) chunks.push(bytes.subarray(offset, end));
    if (type === 'eXIf')
      orientation = readOrientation(bytes.subarray(contentStart, contentEnd));
    if (type === 'IEND') break;
    offset = end;
  }
  const [header, ...rest] = chunks;
  return [
    bytes.subarray(0, SIGNATURE_LENGTH),
    ...(header ? [header] : []),
    ...(orientation === 1 ? [] : [createExifChunk(orientation)]),
    ...rest,
  ];
};
