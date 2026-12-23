import { describe, expect, it } from 'vitest';

import { getPreferredLocale } from './getPreferredLocale';

describe('getPreferredLocale', () => {
  it.each([
    [{ acceptLanguage: 'en-US', saved: 'es' }, 'es'],
    [{ acceptLanguage: 'es-MX,es;q=0.9,en;q=0.8' }, 'es'],
    [{ acceptLanguage: 'fr-FR, en;q=0.8, es;q=0.5' }, 'en'],
    [{ acceptLanguage: 'fr', saved: 'fr' }, 'en'],
    [{ acceptLanguage: null }, 'en'],
  ] as const)('reads %o as %s', (signals, expected) => {
    expect(getPreferredLocale(signals)).toBe(expected);
  });
});
