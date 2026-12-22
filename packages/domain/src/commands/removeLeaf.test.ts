import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { removeLeaf } from './removeLeaf';

const binder = buildBinder([{ back: [[0, 0, 'a']] }, {}]);

describe('removeLeaf', () => {
  it('removes an empty leaf', () => {
    const updated = removeLeaf(binder, { leafId: 'leaf-1', discardContent: false });

    expect(updated.leaves.map(({ id }) => id)).toEqual(['leaf-0']);
  });

  it('requires confirmation when either face has content', () => {
    expect(() => removeLeaf(binder, { leafId: 'leaf-0', discardContent: false })).toThrow(
      'LEAF_HAS_CONTENT',
    );
    expect(
      removeLeaf(binder, { leafId: 'leaf-0', discardContent: true }).leaves,
    ).toHaveLength(1);
  });

  it('rejects unknown and last leaves', () => {
    expect(() => removeLeaf(binder, { leafId: 'unknown', discardContent: true })).toThrow(
      'LEAF_NOT_FOUND',
    );
    expect(() =>
      removeLeaf(buildBinder([{}]), { leafId: 'leaf-0', discardContent: true }),
    ).toThrow('LAST_LEAF');
  });
});
