import { describe, expect, it } from 'vitest';

import { COVER_THICKNESS_MM, getCoverSize } from './coverSize';

describe('getCoverSize', () => {
  it('protects every outer page edge', () => {
    expect(getCoverSize({ width: 160, height: 200 })).toEqual({
      width: 166,
      height: 212,
    });
    expect(COVER_THICKNESS_MM).toBeGreaterThan(0);
  });
});
