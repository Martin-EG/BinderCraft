import { useState } from 'react';

import { Button, TextField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { filterCards } from '../../data/filterCards';
import { useCards } from '../../hooks/useCards';
import { usePlacementSelection } from '../../hooks/usePlacementSelection';
import { Notice } from '../common/Page.styles';
import { AddCardDialog } from './AddCardDialog';
import { CardList, Picker, PickerTitle } from './CardPicker.styles';
import { CardPickerItem } from './CardPickerItem';

export const CardPicker = () => {
  const { data: cards, isError } = useCards();
  const { clear, select, selectedCardId } = usePlacementSelection();
  const [query, setQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const visibleCards = filterCards(cards ?? [], query);
  const hasNoResults = cards !== undefined && visibleCards.length === 0;

  const errorNotice = isError ? (
    <Notice role="alert">{messages.cards.error}</Notice>
  ) : null;
  const emptyNotice = hasNoResults ? (
    <p role="status">{messages.cards.noResults}</p>
  ) : null;
  const addDialog = isAdding ? (
    <AddCardDialog onClose={() => setIsAdding(false)} />
  ) : null;

  return (
    <Picker aria-label={messages.cards.title}>
      <PickerTitle>{messages.cards.title}</PickerTitle>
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
          return (
            <li key={card.id}>
              <CardPickerItem
                card={card}
                isSelected={isSelected}
                onDragEnd={clear}
                onDragStart={pick}
                onToggle={isSelected ? clear : pick}
              />
            </li>
          );
        })}
      </CardList>
      <Button onClick={() => setIsAdding(true)} variant="secondary">
        {messages.cards.add}
      </Button>
      {addDialog}
    </Picker>
  );
};
