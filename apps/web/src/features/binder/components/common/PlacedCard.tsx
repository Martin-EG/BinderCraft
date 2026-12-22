import { Skeleton } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { useCardLookup } from '../../hooks/useCardLookup';
import { useCards } from '../../hooks/useCards';
import { CardFace } from './CardFace';
import { CardFrame } from './CardFace.styles';

interface PlacedCardProps {
  readonly cardId: string;
}

export const PlacedCard = ({ cardId }: PlacedCardProps) => {
  const card = useCardLookup()(cardId);
  const { isPending } = useCards();
  if (!card && isPending) {
    return (
      <CardFrame>
        <Skeleton />
      </CardFrame>
    );
  }
  return <CardFace card={card ?? { id: cardId, name: messages.workspace.unknownCard }} />;
};
