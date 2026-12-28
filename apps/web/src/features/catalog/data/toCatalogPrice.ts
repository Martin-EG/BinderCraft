import { z } from 'zod';

import type { CatalogPrice } from '../types/catalog';

const variantSchema = z.object({ marketPrice: z.number().nullish() });

export const cardPricingSchema = z.object({
  pricing: z
    .object({
      tcgplayer: z.record(z.string(), z.unknown()).nullish(),
    })
    .nullish(),
});

type Pricing = z.infer<typeof cardPricingSchema>['pricing'];

const toLowestMarketPrice = (tcgplayer: Record<string, unknown>): number | null => {
  const prices = Object.values(tcgplayer).flatMap((value) => {
    const variant = variantSchema.safeParse(value);
    return variant.success && variant.data.marketPrice != null
      ? [variant.data.marketPrice]
      : [];
  });
  return prices.length > 0 ? Math.min(...prices) : null;
};

export const toCatalogPrice = (pricing: Pricing): CatalogPrice | null => {
  const market = pricing?.tcgplayer ? toLowestMarketPrice(pricing.tcgplayer) : null;
  return market === null ? null : { amount: market, currency: 'USD' };
};
