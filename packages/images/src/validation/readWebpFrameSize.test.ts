import { describe, expect, it } from 'vitest';

import { createLosslessFrame, createLossyFrame } from '../testing/imageFixtures';
import { createWebpChunk } from '../testing/metadataFixtures';
import { readWebpFrameSize } from './readWebpFrameSize';

const read = (type: string, content: number[]) =>
  readWebpFrameSize({ type, content: new Uint8Array(content) });

describe('readWebpFrameSize', () => {
  it.each([
    ['VP8 ', createLossyFrame],
    ['VP8L', createLosslessFrame],
  ])('reads %s pictures', (type, createFrame) => {
    expect(read(type, createFrame(640, 480))).toEqual({ height: 480, width: 640 });
    expect(read(type, createFrame(16_383, 16_383))).toEqual({
      height: 16_383,
      width: 16_383,
    });
  });

  it.each(['VP8 ', 'VP8L'])('rejects other content inside %s', (type) => {
    expect(read(type, createWebpChunk(type, 'not a picture'))).toBeNull();
    expect(read(type, createWebpChunk(type, 'cut'))).toBeNull();
  });
});
