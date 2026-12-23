import type { ReactNode } from 'react';

import { Skeleton } from '@bindercraft/shared/ui';

import { PlacedCard } from '../common/PlacedCard';
import { PocketNumber } from './Pocket.styles';

interface PocketContentProps {
  readonly artwork: ReactNode;
  readonly cardId: string | null;
  readonly isLoading: boolean;
  readonly number: number;
}

export const PocketContent = ({
  artwork,
  cardId,
  isLoading,
  number,
}: PocketContentProps) => {
  if (cardId) return <PlacedCard cardId={cardId} />;
  if (artwork) return artwork;
  return isLoading ? <Skeleton /> : <PocketNumber>{number}</PocketNumber>;
};
