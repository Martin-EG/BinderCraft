'use client';

import { Button, EmptyState } from '@bindercraft/shared/ui';
import { Page } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

interface ErrorPageProps {
  readonly retry: () => void;
}

export default function ErrorPage({ retry }: ErrorPageProps) {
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
