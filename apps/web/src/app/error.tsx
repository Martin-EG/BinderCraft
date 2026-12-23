'use client';

import { Button, EmptyState } from '@bindercraft/shared/ui';
import { Page } from '@features/binder/components/common/Page.styles';
import { useMessages } from '@i18n/useMessages';

interface ErrorPageProps {
  readonly retry: () => void;
}

export default function ErrorPage({ retry }: ErrorPageProps) {
  const messages = useMessages();

  return (
    <Page>
      <EmptyState
        action={<Button onClick={retry}>{messages.shell.retry}</Button>}
        description={messages.shell.errorDescription}
        title={messages.shell.errorTitle}
      />
    </Page>
  );
}
