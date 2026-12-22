import { describe, expect, it } from 'vitest';

import { getTemplate } from '../templates/getTemplate';
import { getPocketNumber } from './getPocketNumber';

const { geometry } = getTemplate('compact-6', 1);

describe('getPocketNumber', () => {
  it.each([
    [0, 0, 1],
    [0, 2, 3],
    [1, 0, 4],
    [1, 2, 6],
  ])('numbers row %d column %d as %d', (row, column, expected) => {
    expect(getPocketNumber(geometry, { row, column })).toBe(expected);
  });

  it('rejects a pocket outside the template', () => {
    expect(() => getPocketNumber(geometry, { row: 2, column: 0 })).toThrow(
      'INVALID_POCKET',
    );
  });
});
