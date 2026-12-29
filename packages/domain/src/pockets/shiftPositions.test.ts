import { describe, expect, it } from 'vitest';

import { shiftPositions } from './shiftPositions';

const grid = { columns: 3, rows: 3 };
const at = (row: number, column: number) => ({ row, column });
const getTargets = (...args: Parameters<typeof shiftPositions>) =>
  shiftPositions(...args).map(({ to }) => to);

describe('shiftPositions', () => {
  it('puts the first card in the target and keeps the arrangement', () => {
    expect(shiftPositions(grid, [at(1, 0), at(0, 0)], at(1, 1))).toEqual([
      { from: at(0, 0), to: at(1, 1) },
      { from: at(1, 0), to: at(2, 1) },
    ]);
  });

  it('slides the group back inside the page', () => {
    expect(getTargets(grid, [at(0, 0), at(0, 1), at(1, 0)], at(2, 2))).toEqual([
      at(1, 1),
      at(1, 2),
      at(2, 1),
    ]);
    expect(getTargets(grid, [at(0, 2), at(1, 0)], at(0, 0))).toEqual([
      at(0, 2),
      at(1, 0),
    ]);
  });

  it('moves a full page without changing its order', () => {
    const page = [0, 1, 2].flatMap((row) => [0, 1, 2].map((column) => at(row, column)));
    expect(getTargets(grid, page, at(2, 1))).toEqual(page);
  });

  it('returns nothing without positions', () => {
    expect(shiftPositions(grid, [], at(0, 0))).toEqual([]);
  });
});
