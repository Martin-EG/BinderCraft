import { Page } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

export const ArtworkLoading = () => {
  const messages = useMessages();
  return (
    <Page>
      <p role="status">{messages.common.loading}</p>
    </Page>
  );
};
