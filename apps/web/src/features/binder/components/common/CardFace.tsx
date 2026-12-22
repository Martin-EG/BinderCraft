import { getCardTone } from '../../data/getCardTone';
import { ArtworkPlaceholder, CardSurface } from './CardFace.styles';

interface CardFaceProps {
  readonly cardId: string;
  readonly name: string;
}

export const CardFace = ({ cardId, name }: CardFaceProps) => (
  <CardSurface $tone={getCardTone(cardId)}>
    <span>{name}</span>
    <ArtworkPlaceholder aria-hidden />
  </CardSurface>
);
