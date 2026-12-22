import { describe, expect, it } from 'vitest';

import { getVisibleLeaves } from './getVisibleLeaves';

describe('getVisibleLeaves', () => {
  it('keeps the current spread and its neighbors', () => {
    expect(getVisibleLeaves(10, 20)).toEqual([8, 9, 10, 11]);
  });

  it('stops at both covers', () => {
    expect(getVisibleLeaves(0, 20)).toEqual([0, 1]);
    expect(getVisibleLeaves(20, 20)).toEqual([18, 19]);
    expect(getVisibleLeaves(0, 1)).toEqual([0]);
  });
});
