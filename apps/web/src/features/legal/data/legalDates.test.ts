import { describe, expect, it } from 'vitest';

import { getUpdatedDate } from './legalDates';

describe('getUpdatedDate', () => {
  it('writes the date in the language of the page', () => {
    expect(getUpdatedDate('privacy', 'en')).toBe('December 30, 2026');
    expect(getUpdatedDate('terms', 'es')).toBe('30 de diciembre de 2026');
  });

  it('gives the help page no date', () => {
    expect(getUpdatedDate('support', 'en')).toBeNull();
  });
});
