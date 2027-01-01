'use client';

import { Notice, Page, PageHeading, PageTitle } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useIsAdmin } from '../hooks/useIsAdmin';
import { ModerationQueueView } from './ModerationQueueView';

export const ReportReviewScreen = () => {
  const { common, moderation } = useMessages();
  const { data: isAdmin, isError } = useIsAdmin();

  const renderContent = () => {
    if (isError) return <Notice role="alert">{moderation.loadError}</Notice>;
    if (isAdmin === undefined) return <p role="status">{common.loading}</p>;
    if (!isAdmin) return <p>{moderation.notAllowed}</p>;
    return <ModerationQueueView />;
  };

  return (
    <Page>
      <PageHeading>
        <PageTitle>{moderation.title}</PageTitle>
      </PageHeading>
      {renderContent()}
    </Page>
  );
};
