import { expect, it } from 'vitest';

import { toPageIndex } from './toPageIndex';

it.each([
  [0, 'right', 0],
  [1, 'left', 1],
  [1, 'right', 2],
  [2, 'left', 3],
] as const)('numbers spread %i, %s side as page %i', (spreadIndex, side, pageIndex) => {
  expect(toPageIndex({ side, spreadIndex })).toBe(pageIndex);
});
