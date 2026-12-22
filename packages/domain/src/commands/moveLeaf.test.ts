import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { moveLeaf } from './moveLeaf';

const binder = buildBinder([{ front: [[0, 0, 'a']], back: [[0, 0, 'b']] }, {}, {}]);

describe('moveLeaf', () => {
  it('moves both faces together', () => {
    const updated = moveLeaf(binder, 'leaf-0', 2);

    expect(updated.leaves.map(({ id }) => id)).toEqual(['leaf-1', 'leaf-2', 'leaf-0']);
    expect(updated.leaves[2]).toBe(binder.leaves[0]);
  });

  it('rejects unknown leaves and indexes', () => {
    expect(() => moveLeaf(binder, 'unknown', 0)).toThrow('LEAF_NOT_FOUND');
    expect(() => moveLeaf(binder, 'leaf-0', 3)).toThrow('INVALID_LEAF_INDEX');
    expect(() => moveLeaf(binder, 'leaf-0', -1)).toThrow('INVALID_LEAF_INDEX');
  });
});
