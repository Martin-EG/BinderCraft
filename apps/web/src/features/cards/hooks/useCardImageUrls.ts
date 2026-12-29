import type { Card } from '@bindercraft/domain';
import { getCardImageUrls } from '@features/catalog/data/getCardImageUrls';

import { useCardCollection } from './useCardCollection';

export const useCardImageUrls = (card: Pick<Card, 'catalog' | 'photo'> | null) => {
  const { isLoadingPhotos, photoUrls } = useCardCollection();
  const photoUrl = card?.photo && photoUrls[card.photo.assetId];

  return {
    isLoading: isLoadingPhotos && Boolean(card?.photo) && !photoUrl,
    urls: photoUrl ? { large: photoUrl, small: photoUrl } : getCardImageUrls(card),
  };
};
