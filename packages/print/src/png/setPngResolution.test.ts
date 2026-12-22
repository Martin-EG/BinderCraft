import { describe, expect, it } from 'vitest';

import { createPngFixture } from '../testing/pngFixture';
import { getCrc32 } from './getCrc32';
import { listPngChunks } from './listPngChunks';
import { setPngResolution } from './setPngResolution';

const readResolution = (png: Uint8Array<ArrayBuffer>) => {
  const chunk = listPngChunks(png).find(({ type }) => type === 'pHYs');
  if (!chunk) throw new Error('Expected a resolution chunk');
  const view = new DataView(png.buffer, chunk.start);
  return {
    checksum: view.getUint32(17),
    expectedChecksum: getCrc32(png.subarray(chunk.start + 4, chunk.start + 17)),
    unit: view.getUint8(16),
    x: view.getUint32(8),
    y: view.getUint32(12),
  };
};

describe('setPngResolution', () => {
  it('records 300 PPI before the image data', () => {
    const png = setPngResolution(createPngFixture(), 300);
    const { checksum, expectedChecksum, ...resolution } = readResolution(png);

    expect(listPngChunks(png).map(({ type }) => type)).toEqual([
      'IHDR',
      'pHYs',
      'IDAT',
      'IEND',
    ]);
    expect(resolution).toEqual({ unit: 1, x: 11811, y: 11811 });
    expect(checksum).toBe(expectedChecksum);
  });

  it('replaces an existing resolution', () => {
    const png = setPngResolution(setPngResolution(createPngFixture(), 72), 300);

    expect(listPngChunks(png).filter(({ type }) => type === 'pHYs')).toHaveLength(1);
    expect(readResolution(png).x).toBe(11811);
  });
});
