import type { FileChunk, ImageBytes } from '../types/image';
import { checkPartCount } from './checkPartCount';
import { readAscii } from './readAscii';

const FILE_HEADER_LENGTH = 12;
const HEADER_LENGTH = 8;

export const listWebpChunks = (bytes: ImageBytes): FileChunk[] => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: FileChunk[] = [];
  let offset = FILE_HEADER_LENGTH;
  while (offset + HEADER_LENGTH <= bytes.length) {
    const length = view.getUint32(offset + 4, true);
    const end = offset + HEADER_LENGTH + length + (length % 2);
    chunks.push({
      type: readAscii(bytes, offset, offset + 4),
      content: bytes.subarray(offset, end),
    });
    checkPartCount(chunks);
    offset = end;
  }
  return chunks;
};
