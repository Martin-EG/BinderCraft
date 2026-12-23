import { useState } from 'react';

import type { Card } from '@bindercraft/domain';
import { Button, Icon, TextField } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { filterCards } from '../../data/filterCards';
import { useCards } from '../../hooks/useCards';
import { usePlacementSelection } from '../../hooks/usePlacementSelection';
import { Notice } from '../common/Page.styles';
import { CardDialog } from './CardDialog';
import { CardList, CardRow } from './CardPicker.styles';
import { CardPickerItem } from './CardPickerItem';

export const OwnCards = () => {
  const messages = useMessages();
  const { data: cards, isError, isPending } = useCards();
  const { clear, select, selectedCardId } = usePlacementSelection();
  const [query, setQuery] = useState('');
  const [openedCard, setOpenedCard] = useState<Card | 'new' | null>(null);
  const visibleCards = filterCards(cards ?? [], query);
  const hasNoResults = cards !== undefined && visibleCards.length === 0;

  const errorNotice = isError ? (
    <Notice role="alert">{messages.cards.error}</Notice>
  ) : null;
  const emptyMessage = cards?.length ? messages.cards.noResults : messages.cards.none;
  const emptyNotice = hasNoResults ? <p role="status">{emptyMessage}</p> : null;
  const loadingNotice = isPending ? <p role="status">{messages.common.loading}</p> : null;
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
      {loadingNotice}
      {emptyNotice}
      <CardList>
        {visibleCards.map((card) => {
          const isSelected = card.id === selectedCardId;
          const pick = () => select({ kind: 'card', cardId: card.id });
          return (
            <CardRow key={card.id}>
              <CardPickerItem
                card={card}
                isSelected={isSelected}
                onDragEnd={clear}
                onDragStart={pick}
                onToggle={isSelected ? clear : pick}
              />
              <Button
                aria-label={messages.cards.edit(card.name)}
                onClick={() => setOpenedCard(card)}
                size="compact"
                variant="quiet"
              >
                <Icon name="pencil" />
              </Button>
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
