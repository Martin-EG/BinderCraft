'use client';

import { EmptyState } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { Page } from '@features/binder/components/common/Page.styles';
import { useMessages } from '@i18n/useMessages';

export default function NotFoundPage() {
  const messages = useMessages();

  return (
    <Page>
      <EmptyState
        action={<NavigationLink href="/">{messages.workspace.back}</NavigationLink>}
        description={messages.shell.notFoundDescription}
        title={messages.shell.notFoundTitle}
      />
    </Page>
  );
}
