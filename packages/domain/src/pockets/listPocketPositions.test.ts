import { describe, expect, it } from 'vitest';

import { listPocketPositions } from './listPocketPositions';

describe('listPocketPositions', () => {
  it('lists pockets left to right, then top to bottom', () => {
    expect(listPocketPositions({ columns: 2, rows: 2 })).toEqual([
      { row: 0, column: 0 },
      { row: 0, column: 1 },
      { row: 1, column: 0 },
      { row: 1, column: 1 },
    ]);
  });
});
