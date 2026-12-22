import { describe, expect, it } from 'vitest';

import { getLeafProgress } from './getLeafProgress';

describe('getLeafProgress', () => {
  it('turns one leaf between two spreads', () => {
    expect([0, 1, 2, 3].map((leaf) => getLeafProgress(1.25, leaf))).toEqual([
      1, 0.25, 0, 0,
    ]);
  });
});
