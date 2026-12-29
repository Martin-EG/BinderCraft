import type { UseQueryResult } from '@tanstack/react-query';
import { keepPreviousData, useQueries } from '@tanstack/react-query';

import type { Card } from '@bindercraft/domain';

import { catalogProvider } from '../data/catalogProvider';
import { listImagelessCardIds } from '../data/listImagelessCardIds';
import { toImageBatches } from '../data/toImageBatches';
import { catalogKeys } from './catalogKeys';

type ImageUrls = Readonly<Record<string, string>>;

const HOUR = 60 * 60 * 1000;

const mergeImageUrls = (results: readonly UseQueryResult<ImageUrls>[]): ImageUrls =>
  Object.fromEntries(results.flatMap(({ data }) => Object.entries(data ?? {})));

// Each batch is its own query, so a failed one is retried without losing the others.
export const useEnglishImages = (
  cards: readonly Pick<Card, 'catalog' | 'photo'>[],
): ImageUrls =>
  useQueries({
    combine: mergeImageUrls,
    queries: toImageBatches(listImagelessCardIds(cards)).map((cardIds) => ({
      queryKey: catalogKeys.englishImages(cardIds),
      queryFn: () => catalogProvider.getEnglishImages(cardIds),
      placeholderData: keepPreviousData<ImageUrls>,
      staleTime: HOUR,
    })),
  });
