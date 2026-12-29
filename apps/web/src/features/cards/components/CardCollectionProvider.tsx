'use client';

import type { ReactNode } from 'react';

import { CardCollectionContext } from '../hooks/useCardCollection';
import { useLoadedCollection } from '../hooks/useLoadedCollection';

interface CardCollectionProviderProps {
  readonly children: ReactNode;
}

export const CardCollectionProvider = ({ children }: CardCollectionProviderProps) => (
  <CardCollectionContext value={useLoadedCollection()}>{children}</CardCollectionContext>
);
