import { useState } from 'react';

import type { Card } from '@bindercraft/domain';
import { Button, TextField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { filterCards } from '../../data/filterCards';
import { isSampleCard } from '../../data/isSampleCard';
import { useCards } from '../../hooks/useCards';
import { usePlacementSelection } from '../../hooks/usePlacementSelection';
import { Notice } from '../common/Page.styles';
import { CardDialog } from './CardDialog';
import { CardList, CardRow } from './CardPicker.styles';
import { CardPickerItem } from './CardPickerItem';

export const OwnCards = () => {
  const { data: cards, isError } = useCards();
  const { clear, select, selectedCardId } = usePlacementSelection();
  const [query, setQuery] = useState('');
  const [openedCard, setOpenedCard] = useState<Card | 'new' | null>(null);
  const visibleCards = filterCards(cards ?? [], query);
  const hasNoResults = cards !== undefined && visibleCards.length === 0;

  const errorNotice = isError ? (
    <Notice role="alert">{messages.cards.error}</Notice>
  ) : null;
  const emptyNotice = hasNoResults ? (
    <p role="status">{messages.cards.noResults}</p>
  ) : null;
  const cardDialog = openedCard ? (
    <CardDialog
      card={openedCard === 'new' ? null : openedCard}
      onClose={() => setOpenedCard(null)}
    />
  ) : null;

  return (
    <>
      <TextField
        label={messages.cards.search}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={messages.cards.searchPlaceholder}
        type="search"
        value={query}
      />
      {errorNotice}
      {emptyNotice}
      <CardList>
        {visibleCards.map((card) => {
          const isSelected = card.id === selectedCardId;
          const pick = () => select({ kind: 'card', cardId: card.id });
          const editButton = isSampleCard(card.id) ? null : (
            <Button
              aria-label={messages.cards.edit(card.name)}
              onClick={() => setOpenedCard(card)}
              size="compact"
              variant="quiet"
            >
              {messages.cards.editShort}
            </Button>
          );
          return (
            <CardRow key={card.id}>
              <CardPickerItem
                card={card}
                isSelected={isSelected}
                onDragEnd={clear}
                onDragStart={pick}
                onToggle={isSelected ? clear : pick}
              />
              {editButton}
            </CardRow>
          );
        })}
      </CardList>
      <Button onClick={() => setOpenedCard('new')} variant="secondary">
        {messages.cards.add}
      </Button>
      {cardDialog}
    </>
  );
};
