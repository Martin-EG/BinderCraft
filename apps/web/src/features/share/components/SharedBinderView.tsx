import { Page, PageHeading } from '@features/binder/components/common/Page.styles';
import { SpreadView } from '@features/binder/components/workspace/SpreadView';
import { BinderName } from '@features/binder/components/workspace/WorkspaceHeader.styles';
import { useMessages } from '@i18n/useMessages';

import { useSharedSession } from '../hooks/useSharedSession';
import type { SharedBinder } from '../types/share';
import { ReadOnlyNote } from './SharedBinderView.styles';
import { SharedCardDetails } from './SharedCardDetails';
import { SharedSourceProvider } from './SharedSourceProvider';

interface SharedBinderViewProps {
  readonly shared: SharedBinder;
}

export const SharedBinderView = ({ shared }: SharedBinderViewProps) => {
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
      </Page>
    </SharedSourceProvider>
  );
};
