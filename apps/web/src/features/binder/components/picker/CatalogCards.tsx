import { useState } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { CatalogFilterFields } from '@features/catalog/components/CatalogFilterFields';
import { CatalogStatus } from '@features/catalog/components/CatalogStatus';
import { useCatalogSearch } from '@features/catalog/hooks/useCatalogSearch';
import type { CatalogFilters } from '@features/catalog/types/catalog';
import { useMessages } from '@i18n/useMessages';

import { useCatalogPick } from '../../hooks/useCatalogPick';
import { CardList, SourceNote } from './CardPicker.styles';
import { CardPickerItem } from './CardPickerItem';

const PAGE_SIZE = 60;

export const CatalogCards = () => {
  const messages = useMessages();
  const [filters, setFilters] = useState<CatalogFilters>({
    language: 'en',
    query: '',
    setId: '',
  });
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { canSearch, hasError, isSearching, printings, retry, sets } =
    useCatalogSearch(filters);
  const { clear, isPicked, pick } = useCatalogPick();

  const changeFilters = (changed: CatalogFilters) => {
    setFilters(changed);
    setLimit(PAGE_SIZE);
  };
  const printingItems = printings.slice(0, limit).map((printing) => {
    const isSelected = isPicked(printing);
    const select = () => pick(printing);
    return (
      <li key={printing.catalog.cardId}>
        <CardPickerItem
          card={printing}
          isSelected={isSelected}
          onDragEnd={clear}
          onDragStart={select}
          onToggle={isSelected ? clear : select}
        />
      </li>
    );
  });
  const list = printingItems.length > 0 ? <CardList>{printingItems}</CardList> : null;
  const moreButton =
    printings.length > limit ? (
      <Button onClick={() => setLimit(limit + PAGE_SIZE)} variant="secondary">
        {messages.catalog.showMore}
      </Button>
    ) : null;

  return (
    <>
      <CatalogFilterFields filters={filters} onChange={changeFilters} sets={sets} />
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
    </>
  );
};
