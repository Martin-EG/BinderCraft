import type { Card } from '@bindercraft/domain';
import { getCardImageUrls } from '@features/catalog/data/getCardImageUrls';

import { useCardCollection } from './useCardCollection';

export const useCardImageUrls = (card: Pick<Card, 'catalog' | 'photo'> | null) => {
  // Only photos need the cards. A missing card that asked again would never stop failing.
  const hasPhoto = Boolean(card?.photo);
  const { isLoadingPhotos, photoUrls } = useCardCollection(hasPhoto);
  const photoUrl = card?.photo && photoUrls[card.photo.assetId];

  return {
    isLoading: isLoadingPhotos && hasPhoto && !photoUrl,
    urls: photoUrl ? { large: photoUrl, small: photoUrl } : getCardImageUrls(card),
  };
};
