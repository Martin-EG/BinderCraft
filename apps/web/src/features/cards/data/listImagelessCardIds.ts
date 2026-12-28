import type { Card } from '@bindercraft/domain';

export const listImagelessCardIds = (cards: readonly Card[]): string[] => {
  const cardIds = cards.flatMap(({ catalog, photo }) =>
    catalog?.language === 'es' && !catalog.imageUrl && !photo ? [catalog.cardId] : [],
  );
  return [...new Set(cardIds)].toSorted();
};
