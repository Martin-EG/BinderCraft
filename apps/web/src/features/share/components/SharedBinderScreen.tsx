'use client';

import { EmptyState, Page } from '@bindercraft/shared/ui';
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
      </Page>
    );
  }
  if (shared) return <SharedBinderView key={token} shared={shared} token={token} />;

  const texts = {
    busy: [messages.share.busyTitle, messages.share.busyDescription],
    failed: [messages.workspace.errorTitle, messages.workspace.errorDescription],
    unavailable: [messages.share.unavailableTitle, messages.share.unavailableDescription],
  } as const;
  const [title, description] = texts[getSharedProblem(shared, error)];
  return (
    <Page>
      <EmptyState description={description} title={title} />
    </Page>
  );
};
