import { useState } from 'react';

import type { Card } from '@bindercraft/domain';
import { Button, Icon, Notice, TextField } from '@bindercraft/shared/ui';
import { useCards } from '@features/cards/hooks/useCards';
import { usePlacementSelection } from '@features/workspace/hooks/usePlacementSelection';
import { useMessages } from '@i18n/useMessages';

import { filterCards } from '../../data/filterCards';
import { useCardPick } from '../../hooks/useCardPick';
import { useListPages } from '../../hooks/useListPages';
import { CardDialog } from './CardDialog';
import { CardList, CardResults, CardRow } from './CardPicker.styles';
import { CardPickerItem } from './CardPickerItem';

interface OwnCardsProps {
  readonly isCompact?: boolean;
}

export const OwnCards = ({ isCompact = false }: OwnCardsProps) => {
  const messages = useMessages();
  const { data: cards, isError, isPending } = useCards();
  const pickCard = useCardPick();
  const { clear, select, selectedCardId } = usePlacementSelection();
  const [query, setQuery] = useState('');
  const [openedCard, setOpenedCard] = useState<Card | 'new' | null>(null);
  const matchingCards = filterCards(cards ?? [], query);
  const { hasMore, listRef, showFirstPage, showMore, visibleEntries } =
    useListPages(matchingCards);
  const hasNoResults = cards !== undefined && matchingCards.length === 0;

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
  const moreButton = hasMore ? (
    <Button onClick={showMore} variant="secondary">
      {messages.common.showMore}
    </Button>
  ) : null;
  const changeQuery = (changed: string) => {
    setQuery(changed);
    showFirstPage();
  };
  const onAddCard = () => setOpenedCard('new');

  return (
    <>
      <TextField
        isLabelHidden={isCompact}
        label={messages.cards.search}
        onChange={(event) => changeQuery(event.target.value)}
        placeholder={messages.cards.searchPlaceholder}
        type="search"
        value={query}
      />
      <Button onClick={onAddCard} variant="secondary">
        {messages.cards.add}
      </Button>
      <CardResults>
        {errorNotice}
        {loadingNotice}
        {emptyNotice}
        <CardList ref={listRef}>
          {visibleEntries.map((card) => {
            const isSelected = card.id === selectedCardId;
            return (
              <CardRow key={card.id}>
                <CardPickerItem
                  card={card}
                  isSelected={isSelected}
                  onDragEnd={clear}
                  onDragStart={() => select({ kind: 'card', cardId: card.id })}
                  onToggle={isSelected ? clear : () => pickCard(card.id)}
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
        {moreButton}
      </CardResults>
      {cardDialog}
    </>
  );
};
