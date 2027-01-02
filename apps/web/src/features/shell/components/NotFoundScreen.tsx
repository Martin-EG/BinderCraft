import { NavigationLink } from '@features/common/components/NavigationLink';
import { PocketNotice } from '@features/common/components/PocketNotice';
import { useMessages } from '@i18n/useMessages';

export const NotFoundScreen = () => {
  const messages = useMessages();

  return (
    <PocketNotice
      description={messages.shell.notFoundDescription}
      symbols={['4', '0', '4']}
      title={messages.shell.notFoundTitle}
    >
      <NavigationLink href="/binders">{messages.workspace.back}</NavigationLink>
    </PocketNotice>
  );
};
