import { describe, expect, it } from 'vitest';

import { gridFixture } from '../testing/gridFixture';
import { isPositionInGrid } from './isPositionInGrid';

describe('isPositionInGrid', () => {
  it('accepts the first and last pocket', () => {
    expect(isPositionInGrid(gridFixture, { row: 0, column: 0 })).toBe(true);
    expect(isPositionInGrid(gridFixture, { row: 1, column: 2 })).toBe(true);
  });

  it.each([
    { row: 2, column: 0 },
    { row: 0, column: 3 },
    { row: -1, column: 0 },
    { row: 0.5, column: 0 },
  ])('rejects $row, $column', (position) => {
    expect(isPositionInGrid(gridFixture, position)).toBe(false);
  });
});
