import { ShareButton } from '@features/share/components/ShareButton';
import { useMessages } from '@i18n/useMessages';

import { useHistoryControls } from '../../hooks/useHistoryControls';
import { useWorkspaceBinder } from '../../hooks/useWorkspaceBinder';
import { HistoryButtons } from '../common/HistoryButtons';
import { PageHeading } from '../common/Page.styles';
import { SaveStatusIndicator } from './SaveStatusIndicator';
import { BackLink, BinderName, HeaderControls } from './WorkspaceHeader.styles';

interface WorkspaceHeaderProps {
  readonly onReload: () => void;
}

export const WorkspaceHeader = ({ onReload }: WorkspaceHeaderProps) => {
  const messages = useMessages();
  const { binder } = useWorkspaceBinder();
  const historyControls = useHistoryControls();

  return (
    <PageHeading>
      <div>
        <BackLink href="/">{messages.workspace.back}</BackLink>
        <BinderName>{binder.name}</BinderName>
      </div>
      <HeaderControls>
        <SaveStatusIndicator onReload={onReload} />
        <HistoryButtons {...historyControls} />
        <ShareButton binderId={binder.id} />
      </HeaderControls>
    </PageHeading>
  );
};
