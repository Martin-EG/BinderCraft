import { EmptyState } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { Page } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

interface DesignLoadErrorProps {
  readonly binderId: string;
}

export const DesignLoadError = ({ binderId }: DesignLoadErrorProps) => (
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
