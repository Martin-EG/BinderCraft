import { listJpegSegments } from '../format/listJpegSegments';
import { readAscii } from '../format/readAscii';
import type { ImageBytes } from '../types/image';
import { createOrientationExif } from './createOrientationExif';
import { readOrientation } from './readOrientation';

const START_LENGTH = 2;
const SEGMENT_HEADER_LENGTH = 4;
const COMMENT = 0xfe;
const EXIF_MARKER = 0xe1;
const EXIF_LABEL = 'Exif\0\0';
// Colors change without these segments.
const KEPT_LABELS: Readonly<Record<number, string>> = {
  0xe0: 'JFIF\0',
  0xe2: 'ICC_PROFILE\0',
  0xee: 'Adobe',
};

const hasLabel = (segment: ImageBytes, label: string): boolean =>
  readAscii(segment, SEGMENT_HEADER_LENGTH, SEGMENT_HEADER_LENGTH + label.length) ===
  label;

const isPicture = (marker: number, segment: ImageBytes): boolean => {
  const isApplication = marker >= 0xe0 && marker <= 0xef;
  if (!isApplication) return marker !== COMMENT;
  const label = KEPT_LABELS[marker];
  return label !== undefined && hasLabel(segment, label);
};

const createExifSegment = (orientation: number): ImageBytes => {
  const exif = createOrientationExif(orientation);
  const labelEnd = SEGMENT_HEADER_LENGTH + EXIF_LABEL.length;
  const segment = new Uint8Array(labelEnd + exif.length);
  segment.set([0xff, EXIF_MARKER, 0, segment.length - 2]);
  segment.set(new TextEncoder().encode(EXIF_LABEL), SEGMENT_HEADER_LENGTH);
  segment.set(exif, labelEnd);
  return segment;
};

export const removeJpegMetadata = (bytes: ImageBytes): ImageBytes[] => {
  const segments = listJpegSegments(bytes).map(({ end, marker, start }) => ({
    marker,
    content: bytes.subarray(start, end),
  }));
  const exif = segments.find(
    ({ content, marker }) => marker === EXIF_MARKER && hasLabel(content, EXIF_LABEL),
  );
  const orientation = exif
    ? readOrientation(exif.content.subarray(SEGMENT_HEADER_LENGTH + EXIF_LABEL.length))
    : 1;
  return [
    bytes.subarray(0, START_LENGTH),
    ...(orientation === 1 ? [] : [createExifSegment(orientation)]),
    ...segments
      .filter(({ content, marker }) => isPicture(marker, content))
      .map(({ content }) => content),
  ];
};
