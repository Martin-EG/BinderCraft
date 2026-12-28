import type { Locale } from '@i18n/types/locale';

import type { CatalogPrice } from '../types/catalog';

export const formatCatalogPrice = (
  { amount, currency }: CatalogPrice,
  locale: Locale,
): string => amount.toLocaleString(locale, { currency, style: 'currency' });
