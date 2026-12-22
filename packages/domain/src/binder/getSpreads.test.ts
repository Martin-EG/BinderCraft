import { describe, expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { getSpreads } from './getSpreads';

describe('getSpreads', () => {
  it('pairs the back of a leaf with the front of the next leaf', () => {
    const spreadIds = getSpreads(buildBinder([{}, {}])).map(({ left, right }) => [
      left?.id ?? null,
      right?.id ?? null,
    ]);

    expect(spreadIds).toEqual([
      [null, 'leaf-0-front'],
      ['leaf-0-back', 'leaf-1-front'],
      ['leaf-1-back', null],
    ]);
  });
});
