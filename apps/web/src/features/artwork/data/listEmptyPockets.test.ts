import { expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';

import { artworkFace } from '../testing/artworkFixture';
import { listEmptyPockets } from './listEmptyPockets';

it('leaves out cards and pockets of other artwork', () => {
  const { geometry } = testTemplate;

  expect(listEmptyPockets(artworkFace, geometry)).toEqual([
    { row: 0, column: 0 },
    { row: 0, column: 1 },
    { row: 1, column: 1 },
  ]);
  expect(listEmptyPockets(artworkFace, geometry, [{ row: 0, column: 1 }])).toEqual([
    { row: 0, column: 0 },
    { row: 1, column: 1 },
  ]);
});
