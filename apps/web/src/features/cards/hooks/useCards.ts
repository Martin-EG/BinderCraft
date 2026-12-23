import { useQuery } from '@tanstack/react-query';

import { mergeSavedPicks } from '../data/mergeSavedPicks';
import { usePickedCardStore } from '../data/pickedCardStore';
import { cardKeys } from './cardKeys';
import { useCardSource } from './useCardSource';

export const useCards = () => {
  const { loadCards } = useCardSource();
  const picked = usePickedCardStore((state) => state.cards);
  const savedIds = usePickedCardStore((state) => state.savedIds);

  return useQuery({
    queryKey: cardKeys.all,
    queryFn: loadCards,
    select: (cards) => mergeSavedPicks(cards, picked, savedIds),
  });
};
