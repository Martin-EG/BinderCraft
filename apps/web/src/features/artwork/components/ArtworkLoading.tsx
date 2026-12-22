import { Page } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

export const ArtworkLoading = () => (
  <Page>
    <p role="status">{messages.common.loading}</p>
  </Page>
);
