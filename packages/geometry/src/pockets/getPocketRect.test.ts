import { describe, expect, it } from 'vitest';

import { gridFixture } from '../testing/gridFixture';
import { getPocketRect } from './getPocketRect';

describe('getPocketRect', () => {
  it('starts at the page margin', () => {
    expect(getPocketRect(gridFixture, { row: 0, column: 0 })).toEqual({
      x: 20,
      y: 5,
      width: 66,
      height: 91,
    });
  });

  it('advances by pitch instead of aperture', () => {
    expect(getPocketRect(gridFixture, { row: 1, column: 2 })).toMatchObject({
      x: 160,
      y: 100,
    });
  });

  it('rejects positions outside the grid', () => {
    expect(() => getPocketRect(gridFixture, { row: 2, column: 0 })).toThrow(RangeError);
  });
});
