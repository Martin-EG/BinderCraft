import type { FileChunk, ImageSize } from '../types/image';

const HEADER_LENGTH = 8;
const LOSSLESS_SIGNATURE = 0x2f;
const LOSSY_SIGNATURE = [0x9d, 0x01, 0x2a];
const SIZE_MASK = 0x3fff;

export const readWebpFrameSize = ({ content, type }: FileChunk): ImageSize | null => {
  const frame = content.subarray(HEADER_LENGTH);
  if (frame.length < 10) return null;
  const view = new DataView(frame.buffer, frame.byteOffset, frame.byteLength);

  if (type === 'VP8L') {
    if (frame[0] !== LOSSLESS_SIGNATURE) return null;
    const packed = view.getUint32(1, true);
    return {
      height: ((packed >>> 14) & SIZE_MASK) + 1,
      width: (packed & SIZE_MASK) + 1,
    };
  }
  if (LOSSY_SIGNATURE.some((byte, index) => frame[index + 3] !== byte)) return null;
  return {
    height: view.getUint16(8, true) & SIZE_MASK,
    width: view.getUint16(6, true) & SIZE_MASK,
  };
};
