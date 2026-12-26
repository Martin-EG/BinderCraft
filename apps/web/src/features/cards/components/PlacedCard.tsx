import { Skeleton } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useCardLookup } from '../hooks/useCardLookup';
import { useCards } from '../hooks/useCards';
import { CardFace } from './CardFace';
import { CardFrame } from './CardFace.styles';

interface PlacedCardProps {
  readonly cardId: string;
  readonly size?: 'large' | 'small';
}

export const PlacedCard = ({ cardId, size = 'large' }: PlacedCardProps) => {
  const messages = useMessages();
  const card = useCardLookup()(cardId);
  const { isPending } = useCards();
  if (!card && isPending) {
    return (
      <CardFrame>
        <Skeleton />
      </CardFrame>
    );
  }
  return (
    <CardFace
      card={card ?? { id: cardId, name: messages.workspace.unknownCard }}
      size={size}
    />
  );
};
