import type { ImageBytes } from '../../types/image';
import { readAscii } from '../readAscii';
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
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: { readonly type: string; readonly content: ImageBytes }[] = [];
  let orientation = 1;
  let offset = FILE_HEADER_LENGTH;
  while (offset + CHUNK_HEADER_LENGTH <= bytes.length) {
    const type = readAscii(bytes, offset, offset + 4);
    const length = view.getUint32(offset + 4, true);
    const contentStart = offset + CHUNK_HEADER_LENGTH;
    const end = contentStart + length + (length % 2);
    if (PICTURE_CHUNKS.has(type))
      chunks.push({ type, content: bytes.subarray(offset, end) });
    if (type === 'EXIF')
      orientation = readOrientation(bytes.subarray(contentStart, contentStart + length));
    offset = end;
  }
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
