import type { CatalogLanguage } from '@bindercraft/domain';
import { SelectField, TextField } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import type { CatalogFilters, CatalogSet } from '../types/catalog';

interface CatalogFilterFieldsProps {
  readonly filters: CatalogFilters;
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
  onChange,
  sets,
}: CatalogFilterFieldsProps) => {
  const messages = useMessages();
  const setOptions = [
    { label: messages.catalog.allSets, value: '' },
    ...sets.map(({ id, name }) => ({ label: name, value: id })),
  ];

  return (
    <>
      <TextField
        label={messages.catalog.search}
        maxLength={80}
        onChange={(event) => onChange({ ...filters, query: event.target.value })}
        placeholder={messages.catalog.searchPlaceholder}
        type="search"
        value={filters.query}
      />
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
};
