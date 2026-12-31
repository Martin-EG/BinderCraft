import { listJpegSegments } from '../format/listJpegSegments';
import type { ImageBytes, ImageSize } from '../types/image';

const HEIGHT_OFFSET = 5;
const WIDTH_OFFSET = 7;
const START_OF_SCAN = 0xda;
// These markers share the range of the frame headers but hold tables.
const TABLE_MARKERS = new Set([0xc4, 0xc8, 0xcc]);

const isFrame = (marker: number): boolean =>
  marker >= 0xc0 && marker <= 0xcf && !TABLE_MARKERS.has(marker);

export const readJpegSize = (bytes: ImageBytes): ImageSize | null => {
  const segments = listJpegSegments(bytes);
  const frames = segments.filter(({ marker }) => isFrame(marker));
  const [frame] = frames;
  const scan = segments.find(({ marker }) => marker === START_OF_SCAN);
  if (!frame || !scan || frames.length > 1 || scan.start < frame.start) return null;
  if (frame.end - frame.start < WIDTH_OFFSET + 2) return null;

  const view = new DataView(bytes.buffer, bytes.byteOffset + frame.start);
  return { height: view.getUint16(HEIGHT_OFFSET), width: view.getUint16(WIDTH_OFFSET) };
};
