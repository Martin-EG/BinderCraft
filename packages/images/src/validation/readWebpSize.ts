import { listWebpChunks } from '../format/listWebpChunks';
import type { FileChunk, ImageBytes, ImageSize } from '../types/image';
import { readWebpFrameSize } from './readWebpFrameSize';

const SETTINGS_LENGTH = 18;

const readUint24 = (bytes: ImageBytes, offset: number): number =>
  (bytes[offset] ?? 0) +
  (bytes[offset + 1] ?? 0) * 0x100 +
  (bytes[offset + 2] ?? 0) * 0x10000;

const readCanvasSize = ({ content }: FileChunk): ImageSize | null =>
  content.length < SETTINGS_LENGTH
    ? null
    : { height: readUint24(content, 15) + 1, width: readUint24(content, 12) + 1 };

export const readWebpSize = (bytes: ImageBytes): ImageSize | null => {
  const chunks = listWebpChunks(bytes);
  const [first] = chunks;
  const frames = chunks.filter(({ type }) => type === 'VP8 ' || type === 'VP8L');
  const [frame] = frames;
  if (!first || frames.length > 1) return null;
  if (first.type !== 'VP8X') return first === frame ? readWebpFrameSize(first) : null;

  const canvas = readCanvasSize(first);
  if (!frame) return chunks.some(({ type }) => type === 'ANMF') ? canvas : null;
  const size = readWebpFrameSize(frame);
  const isSameSize = size?.width === canvas?.width && size?.height === canvas?.height;
  return isSameSize ? size : null;
};
