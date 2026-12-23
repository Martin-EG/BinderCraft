import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { Card } from '@bindercraft/domain';
import { getCardImageUrls } from '@features/catalog/data/getCardImageUrls';

import { PHOTO_URL_LIFETIME } from '../data/createPhotoUrlLoader';
import { binderKeys } from './binderKeys';
import { useBinderSource } from './useBinderSource';
import { useCards } from './useCards';

export const useCardImageUrls = (card: Pick<Card, 'catalog' | 'photo'> | null) => {
  const { loadPhotoUrls } = useBinderSource();
  const { data: cards = [] } = useCards();
  const assetIds = cards.flatMap(({ photo }) => (photo ? [photo.assetId] : []));
  const { data: photoUrls = {}, isLoading } = useQuery({
    queryKey: binderKeys.cardPhotos(assetIds),
    queryFn: () => loadPhotoUrls(assetIds),
    enabled: assetIds.length > 0,
    placeholderData: keepPreviousData,
    refetchInterval: PHOTO_URL_LIFETIME,
    staleTime: PHOTO_URL_LIFETIME,
  });
  const photoUrl = card?.photo && photoUrls[card.photo.assetId];

  return {
    isLoading: isLoading && Boolean(card?.photo) && !photoUrl,
    urls: photoUrl ? { large: photoUrl, small: photoUrl } : getCardImageUrls(card),
  };
};
