import { NavigationLink } from '@features/common/components/NavigationLink';
import { PocketNotice } from '@features/common/components/PocketNotice';
import { useMessages } from '@i18n/useMessages';

export const MissingBinder = () => {
  const messages = useMessages();

  return (
    <PocketNotice
      description={messages.workspace.missingDescription}
      symbols={['?', '?', '?']}
      title={messages.workspace.missingTitle}
    >
      <NavigationLink href="/binders">{messages.workspace.back}</NavigationLink>
    </PocketNotice>
  );
};
