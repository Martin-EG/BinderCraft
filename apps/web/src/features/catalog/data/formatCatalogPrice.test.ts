import { describe, expect, it } from 'vitest';

import { formatCatalogPrice } from './formatCatalogPrice';

describe('formatCatalogPrice', () => {
  it('formats the amount in dollars for the locale', () => {
    expect(formatCatalogPrice({ amount: 1234.5, currency: 'USD' }, 'en')).toBe(
      '$1,234.50',
    );
  });
});
