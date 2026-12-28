import { describe, expect, it } from 'vitest';

import {
  createExif,
  createJpegSegment,
  joinParts,
  SECRET,
} from '../../testing/metadataFixtures';
import { createOrientationExif } from './createOrientationExif';
import { removeJpegMetadata } from './removeJpegMetadata';

const EXIF_LABEL = [...new TextEncoder().encode('Exif\0\0')];
const START = [0xff, 0xd8];
const JFIF = createJpegSegment(0xe0, 'JFIF\0 1');
const COLORS = createJpegSegment(0xe2, 'ICC_PROFILE\0 colors');
const ADOBE = createJpegSegment(0xee, 'Adobe 1');
const PICTURE = [
  ...createJpegSegment(0xdb, [1]),
  ...createJpegSegment(0xda, [1]),
  5,
  0xff,
  0,
  6,
  0xff,
  0xd9,
];
const createPhotoExif = (orientation: number) =>
  createJpegSegment(0xe1, [...EXIF_LABEL, ...createExif(orientation)]);

const clean = (...parts: number[][]) =>
  joinParts(removeJpegMetadata(new Uint8Array(parts.flat())));

describe('removeJpegMetadata', () => {
  it('keeps the picture and its colors without any other data', () => {
    const cleaned = clean(
      START,
      JFIF,
      createPhotoExif(1),
      createJpegSegment(0xe0, `JFXX\0${SECRET}`),
      createJpegSegment(0xe1, `http://ns.adobe.com/xap/1.0/\0${SECRET}`),
      createJpegSegment(0xe2, `MPF\0${SECRET}`),
      COLORS,
      createJpegSegment(0xed, `Photoshop 3.0\0${SECRET}`),
      ADOBE,
      createJpegSegment(0xfe, SECRET),
      PICTURE,
      START,
      createPhotoExif(1),
    );

    expect(cleaned).toEqual([START, JFIF, COLORS, ADOBE, PICTURE].flat());
  });

  it('keeps only the orientation of a turned photo', () => {
    const orientation = createJpegSegment(0xe1, [
      ...EXIF_LABEL,
      ...createOrientationExif(6),
    ]);

    expect(clean(START, createPhotoExif(6), PICTURE)).toEqual(
      [START, orientation, PICTURE].flat(),
    );
  });
});
