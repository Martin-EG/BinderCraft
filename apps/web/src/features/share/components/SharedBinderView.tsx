import { Page, PageHeading } from '@bindercraft/shared/ui';
import { SpreadView } from '@features/binder/components/workspace/SpreadView';
import { BinderName } from '@features/binder/components/workspace/WorkspaceHeader.styles';
import { LegalLinks } from '@features/common/components/LegalLinks';
import { useMessages } from '@i18n/useMessages';

import { useSharedSession } from '../hooks/useSharedSession';
import type { SharedBinder } from '../types/share';
import { ReportBinder } from './ReportBinder';
import { ReadOnlyNote } from './SharedBinderView.styles';
import { SharedCardDetails } from './SharedCardDetails';
import { SharedSourceProvider } from './SharedSourceProvider';

interface SharedBinderViewProps {
  readonly shared: SharedBinder;
  readonly token: string;
}

export const SharedBinderView = ({ shared, token }: SharedBinderViewProps) => {
  const messages = useMessages();
  const isOpen = useSharedSession(shared.binder);
  const content = isOpen ? (
    <>
      <SpreadView />
      <SharedCardDetails />
    </>
  ) : null;

  return (
    <SharedSourceProvider shared={shared}>
      <Page>
        <PageHeading>
          <BinderName>{shared.binder.name}</BinderName>
          <ReadOnlyNote>{messages.share.readOnly}</ReadOnlyNote>
        </PageHeading>
        {content}
        <ReportBinder token={token} />
        <LegalLinks />
      </Page>
    </SharedSourceProvider>
  );
};
