import { describe, expect, it } from 'vitest';

import { createJpegSegment } from '../../testing/metadataFixtures';
import { listJpegSegments } from './listJpegSegments';

const START = [0xff, 0xd8];
const END = [0xff, 0xd9];
const TABLE = createJpegSegment(0xdb, [1, 2, 3]);
const SCAN = [
  ...createJpegSegment(0xda, [1]),
  5,
  0xff,
  0x00,
  0xff,
  0xd0,
  0xff,
  0xff,
  0,
  6,
];

const listMarkers = (...parts: number[][]) =>
  listJpegSegments(new Uint8Array(parts.flat())).map(({ marker }) => marker);

describe('listJpegSegments', () => {
  it('keeps the compressed picture inside its scan', () => {
    const bytes = new Uint8Array([START, TABLE, SCAN, END].flat());
    const scanStart = START.length + TABLE.length;

    expect(listJpegSegments(bytes)).toEqual([
      { marker: 0xdb, start: 2, end: scanStart },
      { marker: 0xda, start: scanStart, end: scanStart + SCAN.length },
      { marker: 0xd9, start: bytes.length - 2, end: bytes.length },
    ]);
  });

  it('reads every scan of a progressive picture', () => {
    expect(listMarkers(START, SCAN, TABLE, SCAN, END)).toEqual([0xda, 0xdb, 0xda, 0xd9]);
  });

  it('stops at the end of the picture', () => {
    expect(listMarkers(START, SCAN, END, START, TABLE, END)).toEqual([0xda, 0xd9]);
  });

  it('skips filler between segments', () => {
    expect(listMarkers(START, [7, 0xff, 0, 0xff], TABLE, END)).toEqual([0xdb, 0xd9]);
  });

  it.each([
    ['a scan', [START, SCAN], [0xda]],
    ['a scan marker', [START, SCAN, [0xff]], [0xda]],
    ['a table', [START, TABLE.slice(0, 5)], [0xdb]],
    ['a table header', [START, [0xff, 0xdb]], [0xdb]],
    ['a marker', [START, TABLE, [0xff]], [0xdb]],
    ['filler', [START, TABLE, [1]], [0xdb]],
  ])('accepts a file that is cut inside %s', (_, parts, markers) => {
    expect(listMarkers(...parts)).toEqual(markers);
  });
});
