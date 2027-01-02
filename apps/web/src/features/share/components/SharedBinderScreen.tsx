'use client';

import { EmptyState, Page } from '@bindercraft/shared/ui';
import { LegalLinks } from '@features/common/components/LegalLinks';
import { PocketNotice } from '@features/common/components/PocketNotice';
import { useMessages } from '@i18n/useMessages';

import { getSharedProblem } from '../data/getSharedProblem';
import { useSharedBinder } from '../hooks/useSharedBinder';
import { useShareToken } from '../hooks/useShareToken';
import { SharedBinderView } from './SharedBinderView';

export const SharedBinderScreen = () => {
  const messages = useMessages();
  const token = useShareToken();
  const { data: shared, error, isPending } = useSharedBinder(token ?? '');

  if (token === null || isPending) {
    return (
      <Page>
        <p role="status">{messages.common.loading}</p>
        <LegalLinks />
      </Page>
    );
  }
  if (shared) return <SharedBinderView key={token} shared={shared} token={token} />;

  const problem = getSharedProblem(shared, error);
  if (problem === 'unavailable') {
    return (
      <PocketNotice
        description={messages.share.unavailableDescription}
        symbols={['?', '?', '?']}
        title={messages.share.unavailableTitle}
      >
        <LegalLinks />
      </PocketNotice>
    );
  }

  const texts = {
    busy: [messages.share.busyTitle, messages.share.busyDescription],
    failed: [messages.workspace.errorTitle, messages.workspace.errorDescription],
  } as const;
  const [title, description] = texts[problem];
  return (
    <Page>
      <EmptyState description={description} title={title} />
      <LegalLinks />
    </Page>
  );
};
