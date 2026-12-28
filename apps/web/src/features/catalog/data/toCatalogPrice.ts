import { z } from 'zod';

import type { CatalogPrice } from '../types/catalog';

const variantSchema = z.object({ marketPrice: z.number().nullish() });

export const cardPricingSchema = z.object({
  pricing: z
    .object({
      cardmarket: z.object({ avg: z.number().nullish() }).nullish(),
      tcgplayer: z.record(z.string(), z.unknown()).nullish(),
    })
    .nullish(),
});

type Pricing = z.infer<typeof cardPricingSchema>['pricing'];

const toAverageMarketPrice = (tcgplayer: Record<string, unknown>): number | null => {
  const prices = Object.values(tcgplayer).flatMap((value) => {
    const variant = variantSchema.safeParse(value);
    return variant.success && variant.data.marketPrice != null
      ? [variant.data.marketPrice]
      : [];
  });
  return prices.length > 0
    ? prices.reduce((total, price) => total + price, 0) / prices.length
    : null;
};

export const toCatalogPrice = (pricing: Pricing): CatalogPrice | null => {
  const market = pricing?.tcgplayer ? toAverageMarketPrice(pricing.tcgplayer) : null;
  if (market !== null) return { amount: market, currency: 'USD', source: 'tcgplayer' };
  const average = pricing?.cardmarket?.avg;
  return average == null
    ? null
    : { amount: average, currency: 'EUR', source: 'cardmarket' };
};
