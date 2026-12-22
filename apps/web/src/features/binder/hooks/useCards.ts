import { useQuery } from '@tanstack/react-query';

import { cardRepository } from '../data/cardRepository';
import { mergeSavedPicks } from '../data/mergeSavedPicks';
import { usePickedCardStore } from '../data/pickedCardStore';
import { binderKeys } from './binderKeys';

export const useCards = () => {
  const picked = usePickedCardStore((state) => state.cards);
  const savedIds = usePickedCardStore((state) => state.savedIds);

  return useQuery({
    queryKey: binderKeys.cards,
    queryFn: cardRepository.list,
    select: (cards) => mergeSavedPicks(cards, picked, savedIds),
  });
};
