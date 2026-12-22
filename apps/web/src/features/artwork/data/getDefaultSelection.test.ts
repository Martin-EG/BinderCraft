import { describe, expect, it } from 'vitest';

import { buildBinder, testTemplate } from '@bindercraft/domain/testing';

import { getDefaultSelection } from './getDefaultSelection';

type Placements = readonly (readonly [number, number, string])[];

const select = (front: Placements) => {
  const [leaf] = buildBinder([{ front }]).leaves;
  if (!leaf) throw new Error('Expected a leaf');
  return getDefaultSelection(leaf.front, testTemplate.geometry);
};

describe('getDefaultSelection', () => {
  it('starts with the first empty horizontal pair', () => {
    expect(select([])).toEqual([
      { row: 0, column: 0 },
      { row: 0, column: 1 },
    ]);
    expect(select([[0, 0, 'a']])).toEqual([
      { row: 1, column: 0 },
      { row: 1, column: 1 },
    ]);
  });

  it('falls back to one pocket or none', () => {
    const almostFull: Placements = [
      [0, 0, 'a'],
      [0, 1, 'a'],
      [1, 0, 'a'],
    ];

    expect(select(almostFull)).toEqual([{ row: 1, column: 1 }]);
    expect(select([...almostFull, [1, 1, 'a']])).toEqual([]);
  });
});
