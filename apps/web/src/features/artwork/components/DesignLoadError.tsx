import { EmptyState, Page } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/common/components/NavigationLink';
import { useMessages } from '@i18n/useMessages';

interface DesignLoadErrorProps {
  readonly binderId: string;
}

export const DesignLoadError = ({ binderId }: DesignLoadErrorProps) => {
  const messages = useMessages();
  return (
    <Page>
      <EmptyState
        action={
          <NavigationLink href={`/binders/${binderId}`}>
            {messages.artwork.back}
          </NavigationLink>
        }
        description={messages.artwork.designErrorDescription}
        title={messages.artwork.designError}
      />
    </Page>
  );
};
