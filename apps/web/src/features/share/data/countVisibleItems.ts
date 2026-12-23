import type { Binder, Card } from '@bindercraft/domain';

import type { VisibleItems } from '../types/share';

export const countVisibleItems = (
  { leaves }: Binder,
  findCard: (cardId: string) => Card | null,
  countArtworks: (faceId: string) => number,
): VisibleItems => {
  const faces = leaves.flatMap(({ back, front }) => [front, back]);
  const cardIds = new Set(
    faces.flatMap(({ placements }) => placements.map(({ cardId }) => cardId)),
  );
  return {
    artworks: faces.reduce((total, { id }) => total + countArtworks(id), 0),
    cards: cardIds.size,
    photos: [...cardIds].filter((id) => findCard(id)?.photo).length,
  };
};
