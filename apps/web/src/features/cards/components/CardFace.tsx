import type { Card } from '@bindercraft/domain';

import { getCardTone } from '../data/getCardTone';
import { ArtworkPlaceholder, CardFrame, CardSurface } from './CardFace.styles';
import { CardImage } from './CardImage';

interface CardFaceProps {
  readonly card: Pick<Card, 'catalog' | 'id' | 'name' | 'photo'>;
  readonly size?: 'large' | 'small';
}

export const CardFace = ({ card, size = 'large' }: CardFaceProps) => {
  const drawnCard = (
    <CardSurface $tone={getCardTone(card.id)}>
      <span>{card.name}</span>
      <ArtworkPlaceholder aria-hidden />
    </CardSurface>
  );

  return (
    <CardFrame>
      <CardImage card={card} fallback={drawnCard} size={size} />
    </CardFrame>
  );
};
