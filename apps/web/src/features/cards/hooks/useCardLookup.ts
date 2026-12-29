import type { Card } from '@bindercraft/domain';

import { useCardCollection } from './useCardCollection';

export const useCardLookup = (): ((cardId: string) => Card | null) => {
  const { cardsById } = useCardCollection();
  return (cardId) => cardsById.get(cardId) ?? null;
};
