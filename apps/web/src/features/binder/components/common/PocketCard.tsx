import type { SizeMm } from '@bindercraft/geometry';
import { InsertFrame } from '@features/artwork/components/InsertFrame';

import { cardSlot } from '../../data/cardSlot';
import { PlacedCard } from './PlacedCard';

interface PocketCardProps {
  readonly aperture: SizeMm;
  readonly cardId: string;
}

export const PocketCard = ({ aperture, cardId }: PocketCardProps) => (
  <InsertFrame aperture={aperture} trim={cardSlot}>
    <PlacedCard cardId={cardId} />
  </InsertFrame>
);
