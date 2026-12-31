import { listWebpChunks } from '../format/listWebpChunks';
import type { ImageBytes } from '../types/image';
import { createOrientationExif } from './createOrientationExif';
import { readOrientation } from './readOrientation';

const FILE_HEADER_LENGTH = 12;
const CHUNK_HEADER_LENGTH = 8;
const EXIF_FLAG = 0x08;
const XMP_FLAG = 0x04;
const PICTURE_CHUNKS = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP']);

const createExifChunk = (orientation: number): ImageBytes => {
  const exif = createOrientationExif(orientation);
  const chunk = new Uint8Array(CHUNK_HEADER_LENGTH + exif.length);
  chunk.set(new TextEncoder().encode('EXIF'));
  new DataView(chunk.buffer).setUint32(4, exif.length, true);
  chunk.set(exif, CHUNK_HEADER_LENGTH);
  return chunk;
};

const updateFlags = (chunk: ImageBytes, hasExif: boolean): ImageBytes => {
  const updated = chunk.slice();
  const flags = (chunk[CHUNK_HEADER_LENGTH] ?? 0) & ~(EXIF_FLAG | XMP_FLAG);
  updated[CHUNK_HEADER_LENGTH] = hasExif ? flags | EXIF_FLAG : flags;
  return updated;
};

export const removeWebpMetadata = (bytes: ImageBytes): ImageBytes[] => {
  const allChunks = listWebpChunks(bytes);
  const chunks = allChunks.filter(({ type }) => PICTURE_CHUNKS.has(type));
  const exif = allChunks.findLast(({ type }) => type === 'EXIF');
  const orientation = exif
    ? readOrientation(exif.content.subarray(CHUNK_HEADER_LENGTH))
    : 1;
  const hasExif = orientation !== 1 && chunks.some(({ type }) => type === 'VP8X');
  const parts = [
    ...chunks.map(({ content, type }) =>
      type === 'VP8X' ? updateFlags(content, hasExif) : content,
    ),
    ...(hasExif ? [createExifChunk(orientation)] : []),
  ];
  const header = bytes.slice(0, FILE_HEADER_LENGTH);
  const size = parts.reduce((total, { length }) => total + length, 4);
  new DataView(header.buffer).setUint32(4, size, true);
  return [header, ...parts];
};
