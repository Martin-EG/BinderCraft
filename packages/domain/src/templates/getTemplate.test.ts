import { describe, expect, it } from 'vitest';

import { getTemplate } from './getTemplate';

describe('getTemplate', () => {
  it('returns the exact template version', () => {
    expect(getTemplate('compact-6', 1)).toMatchObject({ key: 'compact-6', version: 1 });
  });

  it('never falls back to another version', () => {
    expect(() => getTemplate('compact-6', 2)).toThrow('TEMPLATE_NOT_FOUND');
  });
});
