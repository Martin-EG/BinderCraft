import { describe, expect, it } from 'vitest';

import { getSpineWidth } from './getSpineWidth';

describe('getSpineWidth', () => {
  it('holds every leaf when closed', () => {
    expect(getSpineWidth(1, 2.4)).toBe(36);
    expect(getSpineWidth(20, 2.4)).toBe(60);
    expect(getSpineWidth(12, 5)).toBe(72);
  });
});
