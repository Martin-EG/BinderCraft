import { describe, expect, it } from 'vitest';

import { formatCatalogPrice } from './formatCatalogPrice';

describe('formatCatalogPrice', () => {
  it('formats the amount in its currency and names the source', () => {
    const price = { amount: 1234.5, currency: 'USD', source: 'tcgplayer' } as const;

    expect(formatCatalogPrice(price, 'en')).toBe('$1,234.50 (TCGplayer)');
    expect(
      formatCatalogPrice({ amount: 74.9, currency: 'EUR', source: 'cardmarket' }, 'en'),
    ).toBe('€74.90 (Cardmarket)');
  });
});
