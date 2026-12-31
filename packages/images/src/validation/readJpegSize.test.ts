import { describe, expect, it } from 'vitest';

import { createFrame, createJpeg, joinJpeg, JPEG_SCAN } from '../testing/imageFixtures';
import { createJpegSegment } from '../testing/metadataFixtures';
import { readJpegSize } from './readJpegSize';

const TABLE = createJpegSegment(0xc4, [1, 2, 3, 4, 5, 6, 7]);

describe('readJpegSize', () => {
  it.each([0xc0, 0xc2])('reads the size of frame %i', (marker) => {
    const file = joinJpeg(TABLE, createFrame(640, 480, marker), JPEG_SCAN);

    expect(readJpegSize(file)).toEqual({ height: 480, width: 640 });
  });

  it('reads a file that starts inside a larger one', () => {
    const file = new Uint8Array([9, 9, ...createJpeg(640, 480)]);

    expect(readJpegSize(file.subarray(2))).toEqual({ height: 480, width: 640 });
  });

  it.each([
    ['no frame', joinJpeg(TABLE, JPEG_SCAN)],
    ['no picture', joinJpeg(createFrame(1, 1))],
    ['two frames', joinJpeg(createFrame(1, 1), createFrame(9, 9), JPEG_SCAN)],
    ['the picture before its frame', joinJpeg(JPEG_SCAN, createFrame(1, 1))],
    ['a frame without a size', joinJpeg(createJpegSegment(0xc0, [8]), JPEG_SCAN)],
  ])('rejects a file with %s', (_, file) => {
    expect(readJpegSize(file)).toBeNull();
  });
});
