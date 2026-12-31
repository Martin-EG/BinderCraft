import { expect, it } from 'vitest';

import { createWebp, createWebpChunk } from '../testing/metadataFixtures';
import { listWebpChunks } from './listWebpChunks';

it('lists every part with its filler', () => {
  const chunks = [createWebpChunk('VP8 ', [1, 2, 3]), createWebpChunk('EXIF', [4, 5])];

  expect(listWebpChunks(createWebp(...chunks))).toEqual([
    { type: 'VP8 ', content: new Uint8Array(chunks[0] ?? []) },
    { type: 'EXIF', content: new Uint8Array(chunks[1] ?? []) },
  ]);
});

it('accepts a file that is cut inside a part', () => {
  const file = createWebp(createWebpChunk('VP8 ', [1, 2, 3, 4]));

  expect(listWebpChunks(file.slice(0, -2))[0]?.content).toHaveLength(10);
  expect(listWebpChunks(file.slice(0, 15))).toEqual([]);
});
