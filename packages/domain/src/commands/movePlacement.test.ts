import { describe, expect, it } from 'vitest';

import { getPlacement } from '../binder/getPlacement';
import { buildBinder, testTemplate } from '../testing/buildBinder';
import { movePlacement } from './movePlacement';

const binder = buildBinder([{ front: [[0, 0, 'a']], back: [[1, 1, 'b']] }]);
const from = { faceId: 'leaf-0-front', position: { row: 0, column: 0 } };
const occupied = { faceId: 'leaf-0-back', position: { row: 1, column: 1 } };
const empty = { faceId: 'leaf-0-back', position: { row: 0, column: 1 } };

describe('movePlacement', () => {
  it('moves a placement across faces and keeps its identity', () => {
    const updated = movePlacement(binder, testTemplate, { from, to: empty, swap: false });

    expect(getPlacement(updated, from)).toBeNull();
    expect(getPlacement(updated, empty)).toMatchObject({
      id: getPlacement(binder, from)?.id,
      cardId: 'a',
    });
  });

  it('swaps both placements atomically', () => {
    const updated = movePlacement(binder, testTemplate, {
      from,
      to: occupied,
      swap: true,
    });

    expect(getPlacement(updated, from)?.cardId).toBe('b');
    expect(getPlacement(updated, occupied)?.cardId).toBe('a');
  });

  it('swaps within one face', () => {
    const face = buildBinder([
      {
        front: [
          [0, 0, 'a'],
          [0, 1, 'b'],
        ],
      },
    ]);
    const to = { faceId: 'leaf-0-front', position: { row: 0, column: 1 } };
    const updated = movePlacement(face, testTemplate, { from, to, swap: true });

    expect(getPlacement(updated, from)?.cardId).toBe('b');
    expect(getPlacement(updated, to)?.cardId).toBe('a');
    expect(updated.leaves[0]?.front.placements).toHaveLength(2);
  });

  it('returns the same binder for the same pocket', () => {
    expect(movePlacement(binder, testTemplate, { from, to: from, swap: false })).toBe(
      binder,
    );
  });

  it('rejects occupied, invalid, unknown and empty addresses', () => {
    const move = (overrides: object) => () =>
      movePlacement(binder, testTemplate, { from, to: empty, swap: false, ...overrides });

    expect(move({ to: occupied })).toThrow('POCKET_OCCUPIED');
    expect(move({ to: { ...empty, position: { row: 9, column: 0 } } })).toThrow(
      'INVALID_POCKET',
    );
    expect(move({ to: { ...empty, faceId: 'unknown' } })).toThrow('FACE_NOT_FOUND');
    expect(move({ from: empty })).toThrow('POCKET_EMPTY');
  });
});
