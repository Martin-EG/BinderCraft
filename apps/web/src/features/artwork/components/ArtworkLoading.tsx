import { Page } from '@features/binder/components/common/Page.styles';
import { useMessages } from '@i18n/useMessages';

export const ArtworkLoading = () => {
  const messages = useMessages();
  return (
    <Page>
      <p role="status">{messages.common.loading}</p>
    </Page>
  );
};
