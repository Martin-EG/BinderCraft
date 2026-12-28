import { describe, expect, it } from 'vitest';

import { createExif } from '../../testing/metadataFixtures';
import { readOrientation } from './readOrientation';

describe('readOrientation', () => {
  it.each([true, false])(
    'reads both byte orders, little endian: %s',
    (isLittleEndian) => {
      expect(readOrientation(new Uint8Array(createExif(6, isLittleEndian)))).toBe(6);
    },
  );

  it('reads data that starts inside a larger file', () => {
    const file = new Uint8Array([9, 9, 9, ...createExif(8)]);

    expect(readOrientation(file.subarray(3))).toBe(8);
  });

  it.each([0, 9])('treats the invalid orientation %i as upright', (orientation) => {
    expect(readOrientation(new Uint8Array(createExif(orientation)))).toBe(1);
  });

  it.each([0, 9, 20])('treats data cut after %i bytes as upright', (length) => {
    expect(readOrientation(new Uint8Array(createExif(6)).subarray(0, length))).toBe(1);
  });

  it('treats data without an orientation as upright', () => {
    expect(readOrientation(new Uint8Array(20).fill(0))).toBe(1);
  });
});
