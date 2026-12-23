import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { useMessages } from '@i18n/useMessages';

import { useCanInvite } from '../hooks/useCanInvite';

export const InvitationsLink = () => {
  const messages = useMessages();
  const { data: canInvite = false } = useCanInvite();
  if (!canInvite) return null;

  return (
    <NavigationLink href="/invitations" variant="quiet">
      {messages.invitations.link}
    </NavigationLink>
  );
};
