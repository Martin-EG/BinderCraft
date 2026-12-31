import { describe, expect, it } from 'vitest';

import { getRetryDelay } from './getRetryDelay';

describe('getRetryDelay', () => {
  it('doubles the wait and then stops', () => {
    expect([0, 1, 2, 3, 4, 5].map(getRetryDelay)).toEqual([
      2000,
      4000,
      8000,
      16000,
      32000,
      null,
    ]);
  });
});
