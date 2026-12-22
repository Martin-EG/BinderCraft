import { describe, expect, it } from 'vitest';

import { createPngFixture } from '../testing/pngFixture';
import { readPngSize } from './readPngSize';

describe('readPngSize', () => {
  it('reads pixel dimensions', () => {
    expect(readPngSize(createPngFixture())).toEqual({ width: 1, height: 1 });
  });

  it('rejects a PNG without a header', () => {
    expect(() => readPngSize(createPngFixture().slice(0, 8))).toThrow('no header');
  });
});
