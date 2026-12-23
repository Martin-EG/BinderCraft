import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useLocalImport } from '../../hooks/useLocalImport';
import { Notice } from '../common/Page.styles';
import { ImportPanel, ImportTitle } from './LocalImportNotice.styles';

export const LocalImportNotice = () => {
  const messages = useMessages();
  const { count, hasError, importBinders, isImporting } = useLocalImport();
  if (count === 0) return null;
  const title = messages.localImport.title(count);
  const errorNotice = hasError ? (
    <Notice role="alert">{messages.localImport.error}</Notice>
  ) : null;

  return (
    <ImportPanel aria-label={title}>
      <div>
        <ImportTitle>{title}</ImportTitle>
        <p>{messages.localImport.description}</p>
      </div>
      <Button isLoading={isImporting} onClick={importBinders} variant="secondary">
        {messages.localImport.action}
      </Button>
      {errorNotice}
    </ImportPanel>
  );
};
