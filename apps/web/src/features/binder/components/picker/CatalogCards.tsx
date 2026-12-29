import { useState } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { CatalogFilterFields } from '@features/catalog/components/CatalogFilterFields';
import { CatalogStatus } from '@features/catalog/components/CatalogStatus';
import { useCatalogSearch } from '@features/catalog/hooks/useCatalogSearch';
import type { CatalogFilters } from '@features/catalog/types/catalog';
import { useMessages } from '@i18n/useMessages';

import { useCatalogPick } from '../../hooks/useCatalogPick';
import { useListPages } from '../../hooks/useListPages';
import { CardList, CardResults, SourceNote } from './CardPicker.styles';
import { CardPickerItem } from './CardPickerItem';

interface CatalogCardsProps {
  readonly isCompact?: boolean;
}

export const CatalogCards = ({ isCompact = false }: CatalogCardsProps) => {
  const messages = useMessages();
  const [filters, setFilters] = useState<CatalogFilters>({
    language: 'en',
    query: '',
    setId: '',
  });
  const { canSearch, hasError, isSearching, printings, retry, sets } =
    useCatalogSearch(filters);
  const { hasMore, listRef, showFirstPage, showMore, visibleEntries } =
    useListPages(printings);
  const { clear, isPicked, pick, select } = useCatalogPick();

  const changeFilters = (changed: CatalogFilters) => {
    setFilters(changed);
    showFirstPage();
  };
  const printingItems = visibleEntries.map((printing) => {
    const isSelected = isPicked(printing);
    return (
      <li key={printing.catalog.cardId}>
        <CardPickerItem
          card={printing}
          isSelected={isSelected}
          onDragEnd={clear}
          onDragStart={() => select(printing)}
          onToggle={isSelected ? clear : () => pick(printing)}
        />
      </li>
    );
  });
  const list =
    printingItems.length > 0 ? <CardList ref={listRef}>{printingItems}</CardList> : null;
  const moreButton = hasMore ? (
    <Button onClick={showMore} variant="secondary">
      {messages.common.showMore}
    </Button>
  ) : null;

  return (
    <>
      <CatalogFilterFields
        filters={filters}
        isCompact={isCompact}
        onChange={changeFilters}
        sets={sets}
      />
      <CardResults>
        <CatalogStatus
          canSearch={canSearch}
          count={printings.length}
          hasError={hasError}
          isSearching={isSearching}
          onRetry={retry}
        />
        {list}
        {moreButton}
        <SourceNote>
          <a href="https://tcgdex.dev" rel="noreferrer" target="_blank">
            {messages.catalog.source}
          </a>{' '}
          {messages.catalog.disclaimer}
        </SourceNote>
      </CardResults>
    </>
  );
};
