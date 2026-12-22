import { describe, expect, it } from 'vitest';

import { gridFixture } from '../testing/gridFixture';
import { findPocketAt } from './findPocketAt';
import { getPocketRect } from './getPocketRect';

describe('findPocketAt', () => {
  it('finds each pocket from its center', () => {
    for (let row = 0; row < gridFixture.rows; row += 1) {
      for (let column = 0; column < gridFixture.columns; column += 1) {
        const { height, width, x, y } = getPocketRect(gridFixture, { row, column });
        const center = { x: x + width / 2, y: y + height / 2 };
        expect(findPocketAt(gridFixture, center)).toEqual({ row, column });
      }
    }
  });

  it.each([
    ['binding', { x: 10, y: 50 }],
    ['vertical seam', { x: 88, y: 50 }],
    ['horizontal seam', { x: 50, y: 98 }],
    ['outer edge', { x: 229, y: 50 }],
  ])('ignores the %s', (_, point) => {
    expect(findPocketAt(gridFixture, point)).toBeNull();
  });
});
