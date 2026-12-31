import { checkPartCount } from './checkPartCount';

const START_LENGTH = 2;
const MARKER_START = 0xff;
const STUFFED_BYTE = 0x00;
const END_OF_IMAGE = 0xd9;
const START_OF_SCAN = 0xda;

interface JpegSegment {
  readonly marker: number;
  readonly start: number;
  readonly end: number;
}

const isRestart = (marker: number): boolean => marker >= 0xd0 && marker <= 0xd7;

const findScanEnd = (bytes: Uint8Array, start: number): number => {
  let position = bytes.indexOf(MARKER_START, start);
  while (position !== -1) {
    const next = bytes[position + 1];
    if (next === undefined) return bytes.length;
    if (next !== STUFFED_BYTE && next !== MARKER_START && !isRestart(next))
      return position;
    position = bytes.indexOf(MARKER_START, position + (next === MARKER_START ? 1 : 2));
  }
  return bytes.length;
};

// Phones append previews and videos with their own location after the end of the image.
export const listJpegSegments = (bytes: Uint8Array): JpegSegment[] => {
  const segments: JpegSegment[] = [];
  let offset = START_LENGTH;
  while (offset < bytes.length) {
    const start = bytes.indexOf(MARKER_START, offset);
    const marker = bytes[start + 1];
    if (start === -1 || marker === undefined) break;
    if (marker === END_OF_IMAGE) {
      segments.push({ marker, start, end: start + 2 });
      break;
    }
    if (marker === MARKER_START || marker === STUFFED_BYTE || isRestart(marker)) {
      offset = start + 1;
      continue;
    }
    const length = (bytes[start + 2] ?? 0) * 256 + (bytes[start + 3] ?? 0);
    const headerEnd = Math.min(start + 2 + Math.max(length, 2), bytes.length);
    const end = marker === START_OF_SCAN ? findScanEnd(bytes, headerEnd) : headerEnd;
    segments.push({ marker, start, end });
    checkPartCount(segments);
    offset = end;
  }
  return segments;
};
