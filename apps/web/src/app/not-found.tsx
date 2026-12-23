'use client';

import { EmptyState } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { Page } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

export default function NotFoundPage() {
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
