import { EmptyState } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { Page } from '@features/binder/components/common/Page.styles';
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
