import { expect, it } from 'vitest';

import { createPng, createPngHeader, joinPng } from '../testing/imageFixtures';
import { createPngChunk } from '../testing/metadataFixtures';
import { listPngChunks } from './listPngChunks';

it('lists the parts up to the end of the picture', () => {
  const chunks = listPngChunks(
    new Uint8Array([...createPng(3, 2), ...createPngChunk('tEXt', 'later')]),
  );

  expect(chunks.map(({ type }) => type)).toEqual(['IHDR', 'IDAT', 'IEND']);
  expect([...(chunks[0]?.content ?? [])]).toEqual(createPngHeader(3, 2));
});

it('accepts a file that is cut inside a part', () => {
  const cut = createPngChunk('IDAT', [1, 2, 3]).slice(0, 9);

  expect(listPngChunks(joinPng(cut))).toEqual([
    { type: 'IDAT', content: new Uint8Array(cut) },
  ]);
  expect(listPngChunks(joinPng([0, 0]))).toEqual([]);
});
