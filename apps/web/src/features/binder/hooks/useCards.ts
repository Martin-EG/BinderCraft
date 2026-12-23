import { useQuery } from '@tanstack/react-query';

import { mergeSavedPicks } from '../data/mergeSavedPicks';
import { usePickedCardStore } from '../data/pickedCardStore';
import { binderKeys } from './binderKeys';
import { useBinderSource } from './useBinderSource';

export const useCards = () => {
  const { loadCards } = useBinderSource();
  const picked = usePickedCardStore((state) => state.cards);
  const savedIds = usePickedCardStore((state) => state.savedIds);

  return useQuery({
    queryKey: binderKeys.cards,
    queryFn: loadCards,
    select: (cards) => mergeSavedPicks(cards, picked, savedIds),
  });
};
