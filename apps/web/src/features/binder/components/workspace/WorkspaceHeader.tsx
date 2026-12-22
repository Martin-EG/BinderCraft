import { Button } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { useHistoryControls } from '../../hooks/useHistoryControls';
import { useWorkspaceBinder } from '../../hooks/useWorkspaceBinder';
import { PageHeading } from '../common/Page.styles';
import { SaveStatusIndicator } from './SaveStatusIndicator';
import { BackLink, BinderName, HeaderControls } from './WorkspaceHeader.styles';

interface WorkspaceHeaderProps {
  readonly onReload: () => void;
}

export const WorkspaceHeader = ({ onReload }: WorkspaceHeaderProps) => {
  const { binder } = useWorkspaceBinder();
  const { canRedo, canUndo, redo, undo } = useHistoryControls();

  return (
    <PageHeading>
      <div>
        <BackLink href="/">{messages.workspace.back}</BackLink>
        <BinderName>{binder.name}</BinderName>
      </div>
      <HeaderControls>
        <SaveStatusIndicator onReload={onReload} />
        <Button disabled={!canUndo} onClick={undo} size="compact" variant="secondary">
          {messages.workspace.undo}
        </Button>
        <Button disabled={!canRedo} onClick={redo} size="compact" variant="secondary">
          {messages.workspace.redo}
        </Button>
      </HeaderControls>
    </PageHeading>
  );
};
