import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { Card } from '@bindercraft/domain';
import { catalogProvider } from '@features/catalog/data/catalogProvider';
import { catalogKeys } from '@features/catalog/hooks/catalogKeys';

import { listImagelessCardIds } from '../data/listImagelessCardIds';

const HOUR = 60 * 60 * 1000;

export const useEnglishImages = (cards: readonly Card[] | undefined) => {
  const cardIds = listImagelessCardIds(cards ?? []);
  const { data } = useQuery({
    queryKey: catalogKeys.englishImages(cardIds),
    queryFn: () => catalogProvider.getEnglishImages(cardIds),
    enabled: cardIds.length > 0,
    placeholderData: keepPreviousData,
    staleTime: HOUR,
  });
  return data;
};
