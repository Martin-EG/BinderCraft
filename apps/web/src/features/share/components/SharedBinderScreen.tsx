'use client';

import { EmptyState } from '@bindercraft/shared/ui';
import { Page } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

import { useSharedBinder } from '../hooks/useSharedBinder';
import { useShareToken } from '../hooks/useShareToken';
import { SharedBinderView } from './SharedBinderView';

export const SharedBinderScreen = () => {
  const token = useShareToken();
  const { data: shared, isPending } = useSharedBinder(token ?? '');

  if (token === null || isPending) {
    return (
      <Page>
        <p role="status">{messages.common.loading}</p>
      </Page>
    );
  }
  if (shared) return <SharedBinderView key={token} shared={shared} />;

  const isUnavailable = shared === null;
  return (
    <Page>
      <EmptyState
        description={
          isUnavailable
            ? messages.share.unavailableDescription
            : messages.workspace.errorDescription
        }
        title={
          isUnavailable ? messages.share.unavailableTitle : messages.workspace.errorTitle
        }
      />
    </Page>
  );
};
