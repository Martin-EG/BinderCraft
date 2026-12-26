import type { Binder } from '@bindercraft/domain';
import { listCardIds } from '@bindercraft/domain';
import { ChoiceGroup } from '@bindercraft/shared/ui';
import { PlacedCard } from '@features/cards/components/PlacedCard';
import { cardSlot } from '@features/cards/data/cardSlot';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';
import { useCardName } from '@features/cards/hooks/useCardName';
import { useMessages } from '@i18n/useMessages';

import { CardOption, EmptyNote } from './CoverCardField.styles';

interface CoverCardFieldProps {
  readonly binder: Binder;
  readonly onChange: (cardId: string | null) => void;
  readonly value: string | null;
}

const NO_CARD = '';

export const CoverCardField = ({ binder, onChange, value }: CoverCardFieldProps) => {
  const messages = useMessages();
  const findCard = useCardLookup();
  const getName = useCardName();
  const cardIds = listCardIds(binder);

  if (cardIds.length === 0) return <EmptyNote>{messages.cover.noCards}</EmptyNote>;

  const describeCard = (cardId: string) =>
    [getName(cardId), findCard(cardId)?.collectorNumber].filter(Boolean).join(' · ');
  const choices = [
    {
      value: NO_CARD,
      label: messages.cover.noCard,
      visual: (
        <CardOption $size={cardSlot} aria-hidden>
          {messages.cover.noCard}
        </CardOption>
      ),
    },
    ...cardIds.map((cardId) => ({
      value: cardId,
      label: describeCard(cardId),
      visual: (
        <CardOption $size={cardSlot} aria-hidden>
          <PlacedCard cardId={cardId} size="small" />
        </CardOption>
      ),
    })),
  ];

  return (
    <ChoiceGroup
      areLabelsHidden
      choices={choices}
      legend={messages.cover.card}
      onChange={(cardId) => onChange(cardId || null)}
      value={value ?? NO_CARD}
    />
  );
};
