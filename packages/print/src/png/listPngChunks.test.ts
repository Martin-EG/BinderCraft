import { describe, expect, it } from 'vitest';

import { createPngFixture } from '../testing/pngFixture';
import { listPngChunks } from './listPngChunks';

describe('listPngChunks', () => {
  it('lists consecutive chunks through the end', () => {
    const png = createPngFixture();
    const chunks = listPngChunks(png);

    expect(chunks.map(({ type }) => type)).toEqual(['IHDR', 'IDAT', 'IEND']);
    expect(chunks.at(-1)?.end).toBe(png.length);
  });

  it('rejects other files and truncated data', () => {
    expect(() => listPngChunks(new Uint8Array([1, 2, 3]))).toThrow('not a PNG');
    expect(() => listPngChunks(createPngFixture().slice(0, -2))).toThrow('truncated');
    expect(() => listPngChunks(createPngFixture().slice(0, 40))).toThrow('truncated');
  });
});
