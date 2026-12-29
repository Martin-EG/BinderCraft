import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';

import type { Card } from '@bindercraft/domain';
import { addEnglishImages } from '@features/catalog/data/addEnglishImages';
import { useEnglishImages } from '@features/catalog/hooks/useEnglishImages';

import { createCardIndex } from '../data/createCardIndex';
import { PHOTO_URL_LIFETIME } from '../data/createPhotoUrlLoader';
import { listPhotoIds } from '../data/listPhotoIds';
import { mergeSavedPicks } from '../data/mergeSavedPicks';
import { usePickedCardStore } from '../data/pickedCardStore';
import { sampleCards } from '../data/sampleCards';
import type { CardCollection } from '../types/collection';
import { cardKeys } from './cardKeys';
import { useCardSource } from './useCardSource';

const NO_CARDS: readonly Card[] = [];
const NO_URLS: Readonly<Record<string, string>> = {};

export const useLoadedCollection = (): CardCollection => {
  const queryClient = useQueryClient();
  const { loadCards, loadPhotoUrls } = useCardSource();
  const picked = usePickedCardStore((state) => state.cards);
  const savedIds = usePickedCardStore((state) => state.savedIds);
  const [isRequested, setIsRequested] = useState(false);
  const requestCards = useCallback(() => {
    setIsRequested(true);
    if (queryClient.getQueryState(cardKeys.all)?.status !== 'error') return;
    void queryClient.refetchQueries({ queryKey: cardKeys.all }, { cancelRefetch: false });
  }, [queryClient]);

  const {
    data: savedCards,
    isError,
    isPending,
    isSuccess,
  } = useQuery({
    queryKey: cardKeys.all,
    queryFn: loadCards,
    enabled: isRequested,
    select: useCallback(
      (stored: Card[]) => mergeSavedPicks(stored, picked, savedIds),
      [picked, savedIds],
    ),
  });
  const imageUrls = useEnglishImages(savedCards ?? NO_CARDS);
  const cards = useMemo(
    () => savedCards && addEnglishImages(savedCards, imageUrls),
    [imageUrls, savedCards],
  );
  const cardsById = useMemo(
    () => createCardIndex(cards ?? NO_CARDS, picked, sampleCards),
    [cards, picked],
  );

  const photoIds = useMemo(() => listPhotoIds(savedCards ?? NO_CARDS), [savedCards]);
  const { data: photoUrls = NO_URLS, isLoading: isLoadingPhotos } = useQuery({
    queryKey: cardKeys.photos(photoIds),
    queryFn: () => loadPhotoUrls(photoIds),
    enabled: photoIds.length > 0,
    placeholderData: keepPreviousData,
    refetchInterval: PHOTO_URL_LIFETIME,
    staleTime: PHOTO_URL_LIFETIME,
  });

  return useMemo(
    () => ({
      cards,
      cardsById,
      isError,
      isLoadingPhotos,
      isPending,
      isSuccess,
      photoUrls,
      requestCards,
    }),
    [
      cards,
      cardsById,
      isError,
      isLoadingPhotos,
      isPending,
      isSuccess,
      photoUrls,
      requestCards,
    ],
  );
};
