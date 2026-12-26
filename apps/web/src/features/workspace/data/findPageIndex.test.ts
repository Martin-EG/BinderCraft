import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { findPageIndex } from './findPageIndex';

it.each([
  ['leaf-0-front', 0],
  ['leaf-0-back', 1],
  ['leaf-1-front', 2],
  ['missing', -1],
])('finds the page of %s', (faceId, expected) => {
  expect(findPageIndex(buildBinder([{}, {}]), faceId)).toBe(expected);
});
