import type { Locale } from '@i18n/types/locale';

import type { CatalogPrice } from '../types/catalog';

const SOURCE_NAMES: Readonly<Record<CatalogPrice['source'], string>> = {
  cardmarket: 'Cardmarket',
  tcgplayer: 'TCGplayer',
};

export const formatCatalogPrice = (
  { amount, currency, source }: CatalogPrice,
  locale: Locale,
): string => {
  const formatted = amount.toLocaleString(locale, { currency, style: 'currency' });
  return `${formatted} (${SOURCE_NAMES[source]})`;
};
