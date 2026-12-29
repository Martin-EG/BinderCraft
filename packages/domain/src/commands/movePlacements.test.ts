import { describe, expect, it } from 'vitest';

import { getPlacement } from '../binder/getPlacement';
import { buildBinder, testTemplate } from '../testing/buildBinder';
import { movePlacements } from './movePlacements';

const front = (row: number, column: number) => ({
  faceId: 'leaf-0-front',
  position: { row, column },
});
const back = (row: number, column: number) => ({
  faceId: 'leaf-0-back',
  position: { row, column },
});
const binder = buildBinder([
  {
    front: [
      [0, 0, 'a'],
      [0, 1, 'b'],
    ],
    back: [[0, 1, 'c']],
  },
]);
const moves = [
  { from: front(0, 0), to: back(0, 0) },
  { from: front(0, 1), to: back(0, 1) },
];

describe('movePlacements', () => {
  it('moves cards together and keeps their identities', () => {
    const updated = movePlacements(binder, testTemplate, {
      moves: [
        { from: front(0, 0), to: back(1, 0) },
        { from: front(0, 1), to: back(1, 1) },
      ],
      swap: false,
    });

    expect(updated.leaves[0]?.front.placements).toEqual([]);
    expect(getPlacement(updated, back(1, 0))).toMatchObject({
      cardId: 'a',
      id: getPlacement(binder, front(0, 0))?.id,
    });
    expect(getPlacement(updated, back(1, 1))?.cardId).toBe('b');
    expect(getPlacement(updated, back(0, 1))?.cardId).toBe('c');
  });

  it('refuses to cover other cards unless they swap', () => {
    expect(() => movePlacements(binder, testTemplate, { moves, swap: false })).toThrow(
      'POCKET_OCCUPIED',
    );

    const updated = movePlacements(binder, testTemplate, { moves, swap: true });
    expect(getPlacement(updated, back(0, 1))?.cardId).toBe('b');
    expect(getPlacement(updated, front(0, 1))?.cardId).toBe('c');
    expect(getPlacement(updated, front(0, 0))).toBeNull();
  });

  it('moves a group over its own pockets without a swap', () => {
    const column = buildBinder([
      {
        front: [
          [0, 0, 'a'],
          [0, 1, 'b'],
          [1, 1, 'c'],
        ],
      },
    ]);
    const overlapping = [
      { from: front(0, 0), to: front(0, 1) },
      { from: front(0, 1), to: front(1, 1) },
    ];
    expect(() =>
      movePlacements(column, testTemplate, { moves: overlapping, swap: false }),
    ).toThrow('POCKET_OCCUPIED');

    const updated = movePlacements(column, testTemplate, {
      moves: overlapping,
      swap: true,
    });
    expect(updated.leaves[0]?.front.placements).toHaveLength(3);
    expect(getPlacement(updated, front(0, 1))?.cardId).toBe('a');
    expect(getPlacement(updated, front(1, 1))?.cardId).toBe('b');
    expect(getPlacement(updated, front(0, 0))?.cardId).toBe('c');
  });

  it('returns the same binder when nothing moves', () => {
    const still = [{ from: front(0, 0), to: front(0, 0) }];
    expect(movePlacements(binder, testTemplate, { moves: still, swap: false })).toBe(
      binder,
    );
  });

  it('rejects repeated, outside, empty and unknown pockets', () => {
    const move = (from: typeof moves) => () =>
      movePlacements(binder, testTemplate, { moves: from, swap: true });
    const [first, second] = moves;
    if (!first || !second) throw new Error('Expected two moves');

    expect(move([first, first])).toThrow('INVALID_POCKET');
    expect(move([first, { ...second, to: first.to }])).toThrow('INVALID_POCKET');
    expect(move([{ ...first, to: back(9, 0) }])).toThrow('INVALID_POCKET');
    expect(move([{ from: front(1, 1), to: back(0, 0) }])).toThrow('POCKET_EMPTY');
    expect(move([{ ...first, to: { ...first.to, faceId: 'unknown' } }])).toThrow(
      'FACE_NOT_FOUND',
    );
  });
});
