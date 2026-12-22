import { describe, expect, it } from 'vitest';

import { normalizeBinderName } from './normalizeBinderName';

describe('normalizeBinderName', () => {
  it('trims and collapses whitespace', () => {
    expect(normalizeBinderName('  My   binder ')).toBe('My binder');
  });

  it.each(['', '   ', 'a'.repeat(61)])('rejects %j', (name) => {
    expect(() => normalizeBinderName(name)).toThrow('INVALID_NAME');
  });
});
