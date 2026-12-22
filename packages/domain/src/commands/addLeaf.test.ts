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

  it('respects template capacity', () => {
    const fullBinder = buildBinder(
      Array.from({ length: testTemplate.maxLeaves }, () => ({})),
    );

    expect(() => addLeaf(fullBinder, testTemplate, leaf)).toThrow('CAPACITY_REACHED');
  });
});
