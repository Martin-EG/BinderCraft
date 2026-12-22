import { describe, expect, it } from 'vitest';

import { getEffectivePpi } from './getEffectivePpi';

describe('getEffectivePpi', () => {
  it('compares source pixels with printed size', () => {
    expect(getEffectivePpi(1500, 127)).toBe(300);
    expect(getEffectivePpi(750, 127)).toBe(150);
  });

  it('never rounds up past a quality threshold', () => {
    expect(getEffectivePpi(1499, 127)).toBe(299);
  });
});
