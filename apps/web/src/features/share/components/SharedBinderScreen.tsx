'use client';

import { EmptyState, Page } from '@bindercraft/shared/ui';
import { LegalLinks } from '@features/common/components/LegalLinks';
import { useMessages } from '@i18n/useMessages';

import { useSharedBinder } from '../hooks/useSharedBinder';
import { useShareToken } from '../hooks/useShareToken';
import { SharedBinderView } from './SharedBinderView';

export const SharedBinderScreen = () => {
  const messages = useMessages();
  const token = useShareToken();
  const { data: shared, isPending } = useSharedBinder(token ?? '');

  if (token === null || isPending) {
    return (
      <Page>
        <p role="status">{messages.common.loading}</p>
        <LegalLinks />
      </Page>
    );
  }
  if (shared) return <SharedBinderView key={token} shared={shared} token={token} />;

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
      <LegalLinks />
    </Page>
  );
};
