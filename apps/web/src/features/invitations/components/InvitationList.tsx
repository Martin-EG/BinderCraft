import { Button } from '@bindercraft/shared/ui';
import { Notice } from '@features/binder/components/common/Page.styles';
import { useMessages } from '@i18n/useMessages';

import { useInvitations } from '../hooks/useInvitations';
import { InvitationItem } from './InvitationItem';
import { Codes } from './InvitationList.styles';

export const InvitationList = () => {
  const messages = useMessages();
  const { create, hasActionError, hasLoadError, invitations, isPending, remove } =
    useInvitations();

  const renderContent = () => {
    if (hasLoadError)
      return <Notice role="alert">{messages.invitations.loadError}</Notice>;
    if (!invitations) return <p role="status">{messages.common.loading}</p>;
    if (invitations.length === 0) return <p>{messages.invitations.empty}</p>;
    return (
      <Codes>
        {invitations.map((invitation) => (
          <InvitationItem
            invitation={invitation}
            isPending={isPending}
            key={invitation.code}
            onRemove={() => remove(invitation.code)}
          />
        ))}
      </Codes>
    );
  };
  const actionError = hasActionError ? (
    <Notice role="alert">{messages.invitations.actionError}</Notice>
  ) : null;

  return (
    <>
      <div>
        <Button isLoading={isPending} onClick={create}>
          {messages.invitations.create}
        </Button>
      </div>
      {actionError}
      {renderContent()}
    </>
  );
};
