import type { FileChunk, ImageBytes } from '../types/image';
import { checkPartCount } from './checkPartCount';
import { readAscii } from './readAscii';

const SIGNATURE_LENGTH = 8;
const HEADER_LENGTH = 8;
const CHECKSUM_LENGTH = 4;

// Each part includes its header and checksum. Data after the end of the picture is ignored.
export const listPngChunks = (bytes: ImageBytes): FileChunk[] => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: FileChunk[] = [];
  let offset = SIGNATURE_LENGTH;
  while (offset + HEADER_LENGTH <= bytes.length) {
    const type = readAscii(bytes, offset + 4, offset + HEADER_LENGTH);
    const end = offset + HEADER_LENGTH + view.getUint32(offset) + CHECKSUM_LENGTH;
    chunks.push({ type, content: bytes.subarray(offset, end) });
    checkPartCount(chunks);
    if (type === 'IEND') break;
    offset = end;
  }
  return chunks;
};
