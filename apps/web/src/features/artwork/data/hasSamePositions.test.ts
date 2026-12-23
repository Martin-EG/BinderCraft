import { expect, it } from 'vitest';

import { hasSamePositions } from './hasSamePositions';

it('ignores the order of pockets', () => {
  const first = { row: 0, column: 1 };
  const second = { row: 1, column: 0 };

  expect(hasSamePositions([first, second], [second, first])).toBe(true);
  expect(hasSamePositions([first], [second])).toBe(false);
  expect(hasSamePositions([first], [first, second])).toBe(false);
});
