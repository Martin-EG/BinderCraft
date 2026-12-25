import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { clampPosition } from './clampPosition';

it.each([
  ['before the first page', -1, 'left', 0, 'right'],
  ['on the first page', 0, 'left', 0, 'right'],
  ['between the covers', 1, 'left', 1, 'left'],
  ['between the covers', 1, 'right', 1, 'right'],
  ['on the last page', 2, 'right', 2, 'left'],
  ['after the last page', 9, 'right', 2, 'left'],
] as const)('stays on a real page %s', (_, index, side, spreadIndex, expectedSide) => {
  const binder = buildBinder([{}, {}]);
  expect(clampPosition({ side, spreadIndex: index }, binder)).toEqual({
    side: expectedSide,
    spreadIndex,
  });
});
