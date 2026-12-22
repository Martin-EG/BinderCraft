import type { Card } from '@bindercraft/domain';

import { usePickedCardStore } from '../data/pickedCardStore';
import { useCards } from './useCards';

export const useCardLookup = (): ((cardId: string) => Card | null) => {
  const { data: cards = [] } = useCards();
  const pickedCards = usePickedCardStore((state) => state.cards);
  return (cardId) => [...cards, ...pickedCards].find(({ id }) => id === cardId) ?? null;
};
