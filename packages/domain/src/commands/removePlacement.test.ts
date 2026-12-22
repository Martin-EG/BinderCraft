import { describe, expect, it } from 'vitest';

import { getPlacement } from '../binder/getPlacement';
import { buildBinder } from '../testing/buildBinder';
import { removePlacement } from './removePlacement';

const binder = buildBinder([
  {
    front: [
      [0, 0, 'a'],
      [0, 1, 'b'],
    ],
  },
]);

describe('removePlacement', () => {
  it('empties one pocket and preserves the others', () => {
    const updated = removePlacement(binder, {
      faceId: 'leaf-0-front',
      position: { row: 0, column: 0 },
    });

    expect(updated.leaves[0]?.front.placements.map(({ cardId }) => cardId)).toEqual([
      'b',
    ]);
    expect(
      getPlacement(updated, { faceId: 'leaf-0-front', position: { row: 0, column: 1 } })
        ?.cardId,
    ).toBe('b');
  });

  it('rejects an empty pocket', () => {
    const address = { faceId: 'leaf-0-back', position: { row: 0, column: 0 } };

    expect(() => removePlacement(binder, address)).toThrow('POCKET_EMPTY');
  });
});
