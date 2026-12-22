import { describe, expect, it } from 'vitest';

import { getCrc32 } from './getCrc32';

describe('getCrc32', () => {
  it.each([
    ['123456789', 0xcbf43926],
    ['IEND', 0xae426082],
    ['', 0],
  ])('matches the reference value for %j', (text, checksum) => {
    expect(getCrc32(new TextEncoder().encode(text))).toBe(checksum);
  });
});
