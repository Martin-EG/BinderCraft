import { describe, expect, it } from 'vitest';

import { toKebabCase } from './toKebabCase';

describe('toKebabCase', () => {
  it('converts token names to CSS names', () => {
    expect(toKebabCase('primaryHover')).toBe('primary-hover');
    expect(toKebabCase('canvas')).toBe('canvas');
  });
});
