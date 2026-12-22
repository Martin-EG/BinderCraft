import { describe, expect, it } from 'vitest';

import { getSpineWidth } from './getSpineWidth';

describe('getSpineWidth', () => {
  it('holds every leaf when closed', () => {
    expect(getSpineWidth(1)).toBe(36);
    expect(getSpineWidth(20)).toBe(60);
  });
});
