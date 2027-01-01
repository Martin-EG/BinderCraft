import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing';
import { duplicateFace } from './duplicateFace';

describe('duplicateFace', () => {
  it('preserves pocket positions and creates independent identities', () => {
    const [leaf] = buildBinder([{ back: [[1, 0, 'a']] }]).leaves;
    if (!leaf) throw new Error('Expected a leaf');
    const { back } = leaf;
    const ids = ['face-copy', 'placement-copy'];
    expect(duplicateFace(back, () => ids.shift() ?? '')).toEqual({
      side: 'back',
      id: 'face-copy',
      placements: [
        {
          ...back.placements[0],
          id: 'placement-copy',
        },
      ],
    });
  });
});
