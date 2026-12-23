import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { messages } from '@i18n/messages';

import { useCanInvite } from '../hooks/useCanInvite';

export const InvitationsLink = () => {
  const { data: canInvite = false } = useCanInvite();
  if (!canInvite) return null;

  return (
    <NavigationLink href="/invitations" variant="quiet">
      {messages.invitations.link}
    </NavigationLink>
  );
};
