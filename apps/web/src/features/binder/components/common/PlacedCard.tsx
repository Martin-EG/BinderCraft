import { messages } from '@i18n/messages';

import { useCardLookup } from '../../hooks/useCardLookup';
import { CardFace } from './CardFace';

interface PlacedCardProps {
  readonly cardId: string;
}

export const PlacedCard = ({ cardId }: PlacedCardProps) => {
  const card = useCardLookup()(cardId);
  return <CardFace card={card ?? { id: cardId, name: messages.workspace.unknownCard }} />;
};
