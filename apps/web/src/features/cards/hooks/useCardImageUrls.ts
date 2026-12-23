import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { Card } from '@bindercraft/domain';
import { getCardImageUrls } from '@features/catalog/data/getCardImageUrls';

import { PHOTO_URL_LIFETIME } from '../data/createPhotoUrlLoader';
import { cardKeys } from './cardKeys';
import { useCards } from './useCards';
import { useCardSource } from './useCardSource';

export const useCardImageUrls = (card: Pick<Card, 'catalog' | 'photo'> | null) => {
  const { loadPhotoUrls } = useCardSource();
  const { data: cards = [] } = useCards();
  const assetIds = cards.flatMap(({ photo }) => (photo ? [photo.assetId] : []));
  const { data: photoUrls = {}, isLoading } = useQuery({
    queryKey: cardKeys.photos(assetIds),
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
