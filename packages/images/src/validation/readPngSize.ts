import { listPngChunks } from '../format/listPngChunks';
import type { ImageBytes, ImageSize } from '../types/image';

const HEADER_CHUNK_LENGTH = 25;

export const readPngSize = (bytes: ImageBytes): ImageSize | null => {
  const chunks = listPngChunks(bytes);
  const [header] = chunks;
  const hasOneHeader = chunks.filter(({ type }) => type === 'IHDR').length === 1;
  const hasPixels = chunks.some(({ type }) => type === 'IDAT');
  if (!header || header.type !== 'IHDR' || !hasOneHeader || !hasPixels) return null;
  if (header.content.length !== HEADER_CHUNK_LENGTH) return null;

  const view = new DataView(header.content.buffer, header.content.byteOffset);
  return { height: view.getUint32(12), width: view.getUint32(8) };
};
