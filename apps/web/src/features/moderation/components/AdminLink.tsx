import { NavigationLink } from '@features/common/components/NavigationLink';
import { useMessages } from '@i18n/useMessages';

import { useIsAdmin } from '../hooks/useIsAdmin';

export const AdminLink = () => {
  const messages = useMessages();
  const { data: isAdmin = false } = useIsAdmin();
  if (!isAdmin) return null;

  return (
    <NavigationLink href="/admin/reports" variant="quiet">
      {messages.moderation.link}
    </NavigationLink>
  );
};
