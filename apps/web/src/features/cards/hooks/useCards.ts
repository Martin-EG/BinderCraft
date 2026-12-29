import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { addEnglishImages } from '@features/catalog/data/addEnglishImages';
import { useEnglishImages } from '@features/catalog/hooks/useEnglishImages';

import { mergeSavedPicks } from '../data/mergeSavedPicks';
import { usePickedCardStore } from '../data/pickedCardStore';
import { cardKeys } from './cardKeys';
import { useCardSource } from './useCardSource';

export const useCards = () => {
  const { loadCards } = useCardSource();
  const picked = usePickedCardStore((state) => state.cards);
  const savedIds = usePickedCardStore((state) => state.savedIds);
  const {
    data: cards,
    isError,
    isPending,
    isSuccess,
  } = useQuery({
    queryKey: cardKeys.all,
    queryFn: loadCards,
    select: (stored) => mergeSavedPicks(stored, picked, savedIds),
  });
  const imageUrls = useEnglishImages(cards ?? []);
  const data = useMemo(
    () => cards && addEnglishImages(cards, imageUrls),
    [cards, imageUrls],
  );

  return { data, isError, isPending, isSuccess };
};
