import { describe, expect, it } from 'vitest';

import { cardPricingSchema, toCatalogPrice } from './toCatalogPrice';

const parse = (pricing: unknown) => cardPricingSchema.parse({ pricing }).pricing;

describe('toCatalogPrice', () => {
  it('averages the TCGplayer market prices of the variants in dollars', () => {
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

    expect(toCatalogPrice(pricing)?.amount).toBeCloseTo(0.325);
    expect(toCatalogPrice(pricing)).toMatchObject({
      currency: 'USD',
      source: 'tcgplayer',
    });
  });

  it('has no price when the card is not priced', () => {
    expect(toCatalogPrice(parse(undefined))).toBeNull();
    expect(toCatalogPrice(parse({ tcgplayer: { unit: 'USD' } }))).toBeNull();
    expect(toCatalogPrice(parse({ cardmarket: { avg: null } }))).toBeNull();
  });

  it('falls back to the Cardmarket average in euros', () => {
    const pricing = parse({ cardmarket: { avg: 74.9, unit: 'EUR' }, tcgplayer: null });

    expect(toCatalogPrice(pricing)).toEqual({
      amount: 74.9,
      currency: 'EUR',
      source: 'cardmarket',
    });
  });
});
