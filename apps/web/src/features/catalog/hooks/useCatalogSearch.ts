import { useQuery } from '@tanstack/react-query';

import { addEnglishImages } from '../data/addEnglishImages';
import { catalogProvider } from '../data/catalogProvider';
import { parseCardQuery } from '../data/parseCardQuery';
import { toCatalogPrintings } from '../data/toCatalogPrintings';
import type { CatalogFilters } from '../types/catalog';
import { catalogKeys } from './catalogKeys';
import { useDebouncedValue } from './useDebouncedValue';
import { useEnglishImages } from './useEnglishImages';

const HOUR = 60 * 60 * 1000;
const SEARCH_DELAY = 300;
const MIN_NAME_LENGTH = 2;

export const useCatalogSearch = ({ language, query, setId }: CatalogFilters) => {
  const settledQuery = useDebouncedValue(query, SEARCH_DELAY);
  const { name, number, total } = parseCardQuery(settledQuery);
  // One Japanese character can already be a meaningful name.
  const minLength = language === 'ja' ? 1 : MIN_NAME_LENGTH;
  const onlyNumber = setId === '' && name === '' ? number : null;
  const canSearch = setId !== '' || name.length >= minLength || onlyNumber !== null;
  const sets = useQuery({
    queryKey: catalogKeys.sets(language),
    queryFn: () => catalogProvider.listSets(language),
    gcTime: 24 * HOUR,
    staleTime: 24 * HOUR,
  });
  const cards = useQuery({
    queryKey: catalogKeys.cards(language, name, setId, onlyNumber),
    queryFn: () =>
      catalogProvider.listCards(language, { name, number: onlyNumber, setId }),
    enabled: canSearch,
    staleTime: HOUR,
  });
  const printings =
    canSearch && sets.data && cards.data
      ? toCatalogPrintings(cards.data, sets.data, { number, total }, language)
      : [];
  const imageUrls = useEnglishImages(printings);
  const hasError = sets.isError || (canSearch && cards.isError);

  return {
    canSearch,
    hasError,
    isSearching: canSearch && !hasError && (sets.isPending || cards.isPending),
    printings: addEnglishImages(printings, imageUrls),
    retry: () => {
      if (sets.isError) void sets.refetch();
      if (cards.isError) void cards.refetch();
    },
    sets: sets.data ?? [],
  };
};
