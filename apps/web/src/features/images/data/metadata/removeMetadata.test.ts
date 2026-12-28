import { describe, expect, it } from 'vitest';

import {
  createJpegSegment,
  createPngChunk,
  createWebp,
  createWebpChunk,
  SECRET,
} from '../../testing/metadataFixtures';
import { removeMetadata } from './removeMetadata';

const files = {
  jpeg: new Uint8Array([
    0xff,
    0xd8,
    ...createJpegSegment(0xfe, SECRET),
    ...createJpegSegment(0xdb, 'picture'),
  ]),
  png: new Uint8Array([
    ...[137, 80, 78, 71, 13, 10, 26, 10],
    ...createPngChunk('tEXt', SECRET),
    ...createPngChunk('IDAT', 'picture'),
  ]),
  webp: createWebp(createWebpChunk('XMP ', SECRET), createWebpChunk('VP8 ', 'picture')),
};

describe('removeMetadata', () => {
  it.each(Object.entries(files))('cleans a %s file', async (format, bytes) => {
    const type = `image/${format}`;
    const cleaned = await removeMetadata(
      new File([bytes], `${SECRET}.${format}`, { type }),
    );
    const text = new TextDecoder('latin1').decode(await cleaned.arrayBuffer());

    expect(cleaned.type).toBe(type);
    expect(cleaned).not.toHaveProperty('name');
    expect(text).toContain('picture');
    expect(text).not.toContain(SECRET);
  });

  it('refuses content that it cannot clean', async () => {
    await expect(removeMetadata(new Blob([SECRET]))).rejects.toMatchObject({
      code: 'type',
    });
  });
});
