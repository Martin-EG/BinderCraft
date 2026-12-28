import { useQuery } from '@tanstack/react-query';
import { use } from 'react';

import { catalogProvider } from '@features/catalog/data/catalogProvider';
import { formatCatalogPrice } from '@features/catalog/data/formatCatalogPrice';
import { catalogKeys } from '@features/catalog/hooks/catalogKeys';
import { LocaleContext } from '@i18n/localeContext';

import { useCardLookup } from './useCardLookup';

const HOUR = 60 * 60 * 1000;

export const useCardPrice = (cardId: string): string | null => {
  const { locale } = use(LocaleContext);
  const catalog = useCardLookup()(cardId)?.catalog;
  const { data: price } = useQuery({
    queryKey: catalogKeys.price(catalog?.language ?? 'en', catalog?.cardId ?? ''),
    queryFn: () =>
      catalog ? catalogProvider.getPrice(catalog.language, catalog.cardId) : null,
    enabled: Boolean(catalog),
    staleTime: HOUR,
  });
  return price ? formatCatalogPrice(price, locale) : null;
};
