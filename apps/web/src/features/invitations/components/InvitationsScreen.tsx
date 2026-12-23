'use client';

import {
  Notice,
  Page,
  PageHeading,
  PageTitle,
} from '@features/binder/components/common/Page.styles';
import { useMessages } from '@i18n/useMessages';

import { useCanInvite } from '../hooks/useCanInvite';
import { InvitationList } from './InvitationList';

export const InvitationsScreen = () => {
  const messages = useMessages();
  const { data: canInvite, isError } = useCanInvite();

  const renderContent = () => {
    if (isError) return <Notice role="alert">{messages.invitations.loadError}</Notice>;
    if (canInvite === undefined) return <p role="status">{messages.common.loading}</p>;
    if (!canInvite) return <p>{messages.invitations.notAllowed}</p>;
    return (
      <>
        <p>{messages.invitations.description}</p>
        <InvitationList />
      </>
    );
  };

  return (
    <Page>
      <PageHeading>
        <PageTitle>{messages.invitations.title}</PageTitle>
      </PageHeading>
      {renderContent()}
    </Page>
  );
};
