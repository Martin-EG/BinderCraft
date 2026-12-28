import { describe, expect, it } from 'vitest';

import { cardPricingSchema, toCatalogPrice } from './toCatalogPrice';

const parse = (pricing: unknown) => cardPricingSchema.parse({ pricing }).pricing;

describe('toCatalogPrice', () => {
  it('uses the lowest TCGplayer market price in dollars', () => {
    const pricing = parse({
      cardmarket: { avg: 0.08, unit: 'EUR' },
      tcgplayer: {
        normal: { marketPrice: 0.24 },
        'reverse-holofoil': { marketPrice: 0.41 },
        holofoil: { marketPrice: null },
        unit: 'USD',
        updated: '2026-12-28T14:34:05.721Z',
      },
    });

    expect(toCatalogPrice(pricing)).toEqual({ amount: 0.24, currency: 'USD' });
  });

  it('has no price when the card is not priced', () => {
    expect(toCatalogPrice(parse(undefined))).toBeNull();
    expect(toCatalogPrice(parse({ tcgplayer: { unit: 'USD' } }))).toBeNull();
  });
});
