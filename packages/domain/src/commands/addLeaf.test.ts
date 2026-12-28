import { describe, expect, it } from 'vitest';

import { createLeaf } from '../binder/createLeaf';
import { buildBinder, testTemplate } from '../testing/buildBinder';
import { createIdSequence } from '../testing/createIdSequence';
import { addLeaf } from './addLeaf';

const leaf = createLeaf(createIdSequence('new'));

describe('addLeaf', () => {
  it('appends the leaf', () => {
    expect(addLeaf(buildBinder([{}]), testTemplate, leaf).leaves.at(-1)).toBe(leaf);
  });

  it('inserts the leaf at a position', () => {
    const { leaves } = addLeaf(buildBinder([{}, {}]), testTemplate, leaf, 1);

    expect(leaves.map(({ id }) => id)).toEqual(['leaf-0', leaf.id, 'leaf-1']);
  });

  it.each([-1, 3, 0.5])('rejects position %d', (toIndex) => {
    expect(() => addLeaf(buildBinder([{}, {}]), testTemplate, leaf, toIndex)).toThrow(
      'INVALID_LEAF_INDEX',
    );
  });

  it('respects template capacity', () => {
    const fullBinder = buildBinder(
      Array.from({ length: testTemplate.maxLeaves }, () => ({})),
    );

    expect(() => addLeaf(fullBinder, testTemplate, leaf)).toThrow('CAPACITY_REACHED');
  });
});
