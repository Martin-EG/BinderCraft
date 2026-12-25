import { useId, useState } from 'react';

import type { CatalogLanguage } from '@bindercraft/domain';
import { Button, Icon, SelectField, TextField } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import type { CatalogFilters, CatalogSet } from '../types/catalog';
import { FilterOptions, SearchRow } from './CatalogFilterFields.styles';

interface CatalogFilterFieldsProps {
  readonly filters: CatalogFilters;
  readonly isCompact?: boolean;
  readonly onChange: (filters: CatalogFilters) => void;
  readonly sets: readonly CatalogSet[];
}

const languages: readonly { readonly label: string; readonly value: CatalogLanguage }[] =
  [
    { label: 'English', value: 'en' },
    { label: 'Español', value: 'es' },
    { label: '日本語', value: 'ja' },
  ];

export const CatalogFilterFields = ({
  filters,
  isCompact = false,
  onChange,
  sets,
}: CatalogFilterFieldsProps) => {
  const messages = useMessages();
  const optionsId = useId();
  const [isShowingOptions, setIsShowingOptions] = useState(false);
  const setOptions = [
    { label: messages.catalog.allSets, value: '' },
    ...sets.map(({ id, name }) => ({ label: name, value: id })),
  ];

  const searchField = (
    <TextField
      isLabelHidden={isCompact}
      label={messages.catalog.search}
      maxLength={80}
      onChange={(event) => onChange({ ...filters, query: event.target.value })}
      placeholder={messages.catalog.searchPlaceholder}
      type="search"
      value={filters.query}
    />
  );
  const selectFields = (
    <>
      <SelectField
        label={messages.catalog.set}
        onChange={(setId) => onChange({ ...filters, setId })}
        options={setOptions}
        value={filters.setId}
      />
      <SelectField
        label={messages.catalog.language}
        onChange={(language) => onChange({ ...filters, language, setId: '' })}
        options={languages}
        value={filters.language}
      />
    </>
  );

  if (!isCompact) {
    return (
      <>
        {searchField}
        {selectFields}
      </>
    );
  }

  return (
    <>
      <SearchRow>
        {searchField}
        <Button
          aria-controls={optionsId}
          aria-expanded={isShowingOptions}
          aria-label={messages.catalog.filters}
          onClick={() => setIsShowingOptions(!isShowingOptions)}
          variant="secondary"
        >
          <Icon name="filter" />
        </Button>
      </SearchRow>
      <FilterOptions hidden={!isShowingOptions} id={optionsId}>
        {selectFields}
      </FilterOptions>
    </>
  );
};
