import type { Binder, Card } from '@bindercraft/domain';
import { listCardIds } from '@bindercraft/domain';

import type { VisibleItems } from '../types/share';

export const countVisibleItems = (
  binder: Binder,
  findCard: (cardId: string) => Card | null,
  countArtworks: (faceId: string) => number,
): VisibleItems => {
  const faces = binder.leaves.flatMap(({ back, front }) => [front, back]);
  const cardIds = listCardIds(binder);
  return {
    artworks: faces.reduce((total, { id }) => total + countArtworks(id), 0),
    cards: cardIds.length,
    photos: cardIds.filter((id) => findCard(id)?.photo).length,
  };
};
