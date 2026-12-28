import { Sheet } from '@bindercraft/shared/ui';
import { ViewSwitch } from '@features/viewer/components/ViewSwitch';
import { useBinderView } from '@features/viewer/hooks/useBinderView';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import type { PagePanel } from '../../types/pagePanel';
import { AddLeafButton } from './AddLeafButton';
import { Options } from './PageBar.styles';
import { PageToolbars } from './PageToolbars';
import { SpreadThumbnails } from './SpreadThumbnails';

interface PagePanelsProps {
  readonly onClose: () => void;
  readonly panel: PagePanel | null;
}

export const PagePanels = ({ onClose, panel }: PagePanelsProps) => {
  const messages = useMessages();
  const { changeView, view } = useBinderView();
  const { isReadOnly } = useWorkspaceBinder();
  if (!panel) return null;

  const addButton = isReadOnly ? null : <AddLeafButton onAdd={onClose} />;
  const content =
    panel === 'pages' ? (
      <SpreadThumbnails onSelect={onClose} />
    ) : (
      <Options>
        <ViewSwitch onChange={changeView} view={view} />
        <PageToolbars onDuplicate={onClose} />
        {addButton}
      </Options>
    );

  return (
    <Sheet
      closeLabel={messages.common.close}
      isOpen
      key={panel}
      onClose={onClose}
      title={
        panel === 'pages' ? messages.workspace.allPages : messages.workspace.pageOptions
      }
    >
      {content}
    </Sheet>
  );
};
