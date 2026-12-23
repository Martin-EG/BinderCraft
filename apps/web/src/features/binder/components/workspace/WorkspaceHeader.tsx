import { HeaderControls, PageHeading } from '@bindercraft/shared/ui';
import { HistoryButtons } from '@features/common/components/HistoryButtons';
import { ShareButton } from '@features/share/components/ShareButton';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { useHistoryControls } from '../../hooks/useHistoryControls';
import { SaveStatusIndicator } from './SaveStatusIndicator';
import { BackLink, BinderName } from './WorkspaceHeader.styles';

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
