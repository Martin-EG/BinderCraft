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
    expect(toCatalogPrice(pricing)?.currency).toBe('USD');
  });

  it('has no price when the card is not priced', () => {
    expect(toCatalogPrice(parse(undefined))).toBeNull();
    expect(toCatalogPrice(parse({ tcgplayer: { unit: 'USD' } }))).toBeNull();
  });

  it('ignores cards that are sold only on Cardmarket', () => {
    const pricing = parse({ cardmarket: { avg: 74.9, unit: 'EUR' }, tcgplayer: null });

    expect(toCatalogPrice(pricing)).toBeNull();
  });
});
