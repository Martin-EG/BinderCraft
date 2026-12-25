import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { getPageAt } from './getPageAt';

it.each([
  [-1, undefined],
  [0, 'leaf-0-front'],
  [1, 'leaf-0-back'],
  [2, 'leaf-1-front'],
  [3, 'leaf-1-back'],
  [4, undefined],
])('finds the face of page %i', (pageIndex, faceId) => {
  expect(getPageAt(buildBinder([{}, {}]), pageIndex)?.face.id).toBe(faceId);
});
