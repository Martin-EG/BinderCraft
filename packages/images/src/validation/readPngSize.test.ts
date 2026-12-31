import { describe, expect, it } from 'vitest';

import { createPng, createPngHeader, joinPng } from '../testing/imageFixtures';
import { createPngChunk } from '../testing/metadataFixtures';
import { readPngSize } from './readPngSize';

const PIXELS = createPngChunk('IDAT', [1]);

describe('readPngSize', () => {
  it('reads the size of the picture', () => {
    expect(readPngSize(createPng(640, 480))).toEqual({ height: 480, width: 640 });
  });

  it.each([
    ['no parts', joinPng()],
    ['no pixels', joinPng(createPngHeader(1, 1))],
    ['pixels before the header', joinPng(PIXELS, createPngHeader(1, 1))],
    ['two headers', joinPng(createPngHeader(1, 1), createPngHeader(9, 9), PIXELS)],
    ['a short header', joinPng(createPngChunk('IHDR', [1]), PIXELS)],
  ])('rejects a file with %s', (_, file) => {
    expect(readPngSize(file)).toBeNull();
  });
});
