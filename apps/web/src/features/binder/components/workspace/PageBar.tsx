import { useState } from 'react';

import { Button, Icon } from '@bindercraft/shared/ui';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { usePickerTarget } from '../../hooks/usePickerTarget';
import type { PagePanel } from '../../types/pagePanel';
import { OpenCardsButton } from './OpenCardsButton';
import { Actions, Bar } from './PageBar.styles';
import { PagePanels } from './PagePanels';
import { TurnButton } from './TurnButton';

export const PageBar = () => {
  const messages = useMessages();
  const { isReadOnly } = useWorkspaceBinder();
  const { index, isSinglePage, total } = usePageNavigation();
  const { close, isOpen: isPickerOpen } = usePickerTarget();
  const [panel, setPanel] = useState<PagePanel | null>(null);
  if (isPickerOpen && panel) setPanel(null);
  const describePosition = isSinglePage
    ? messages.workspace.page
    : messages.workspace.spread;
  const cardsButton = isReadOnly ? null : <OpenCardsButton />;

  const openPanel = (nextPanel: PagePanel) => {
    close();
    setPanel(nextPanel);
  };

  return (
    <>
      <Bar aria-label={messages.workspace.allPages}>
        <TurnButton direction="back" />
        <Button onClick={() => openPanel('pages')} size="compact" variant="quiet">
          <span aria-live="polite">{describePosition(index + 1, total)}</span>
        </Button>
        <TurnButton direction="forward" />
        <Actions>
          {cardsButton}
          <Button
            aria-label={messages.workspace.pageOptions}
            onClick={() => openPanel('options')}
            size="compact"
            variant="quiet"
          >
            <Icon name="more" />
          </Button>
        </Actions>
      </Bar>
      <PagePanels onClose={() => setPanel(null)} panel={panel} />
    </>
  );
};
