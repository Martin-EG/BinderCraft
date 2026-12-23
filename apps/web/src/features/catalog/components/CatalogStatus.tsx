import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { StatusError } from './CatalogStatus.styles';

interface CatalogStatusProps {
  readonly canSearch: boolean;
  readonly count: number;
  readonly hasError: boolean;
  readonly isSearching: boolean;
  readonly onRetry: () => void;
}

export const CatalogStatus = ({
  canSearch,
  count,
  hasError,
  isSearching,
  onRetry,
}: CatalogStatusProps) => {
  const messages = useMessages();

  if (hasError) {
    return (
      <StatusError role="alert">
        <p>{messages.catalog.error}</p>
        <Button onClick={onRetry} size="compact" variant="secondary">
          {messages.catalog.retry}
        </Button>
      </StatusError>
    );
  }

  const getMessage = (): string => {
    if (!canSearch) return messages.catalog.hint;
    if (isSearching) return messages.catalog.searching;
    return count > 0 ? messages.catalog.count(count) : messages.catalog.noResults;
  };

  return <p role="status">{getMessage()}</p>;
};
