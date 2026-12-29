import { createContext, useContext, useEffect } from 'react';

import type { CardCollection } from '../types/collection';

export const CardCollectionContext = createContext<CardCollection | null>(null);

export const useCardCollection = (isNeeded = true): CardCollection => {
  const collection = useContext(CardCollectionContext);
  if (!collection) throw new Error('Cards need a CardCollectionProvider');
  const { requestCards } = collection;

  useEffect(() => {
    if (isNeeded) requestCards();
  }, [isNeeded, requestCards]);

  return collection;
};
