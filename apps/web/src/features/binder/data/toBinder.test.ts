import { describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { createBinderRow } from '../testing/createBinderRow';
import { toBinder } from './toBinder';

const binder = buildBinder([
  { front: [[0, 1, 'sample-1']], back: [[1, 0, 'user-card']] },
  { front: [[1, 1, 'sample-2']] },
]);

describe('toBinder', () => {
  it('restores leaf order, sides, positions and card references', () => {
    expect(toBinder(createBinderRow(binder))).toEqual(binder);
  });

  it('rejects a leaf without both faces', () => {
    const row = createBinderRow(binder);
    const leaves = row.leaves.map((leaf) => ({ ...leaf, faces: leaf.faces.slice(1) }));

    expect(() => toBinder({ ...row, leaves })).toThrow();
  });
});
