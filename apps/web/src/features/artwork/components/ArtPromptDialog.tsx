import { Button, Dialog } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import type { useArtPrompt } from '../hooks/useArtPrompt';
import { ArtPromptFields } from './ArtPromptFields';
import { ArtPromptResult } from './ArtPromptResult';
import { Panel, PanelNote } from './Panel.styles';

interface ArtPromptDialogProps {
  readonly cards: readonly { readonly name: string; readonly pocket: number }[];
  readonly onClose: () => void;
  readonly onSelectAll: () => void;
  readonly prompt: ReturnType<typeof useArtPrompt>;
}

export const ArtPromptDialog = ({
  cards,
  onClose,
  onSelectAll,
  prompt: { change, insertCount, settings, text },
}: ArtPromptDialogProps) => {
  const messages = useMessages();
  const result = text ? (
    <ArtPromptResult hasCard={settings.cardPocket !== null} text={text} />
  ) : null;

  return (
    <Dialog onClose={onClose} title={messages.artPrompt.dialogTitle}>
      <Panel>
        <PanelNote role="status">{messages.artPrompt.pockets(insertCount)}</PanelNote>
        <Button onClick={onSelectAll} size="compact" variant="secondary">
          {messages.artPrompt.selectAll}
        </Button>
        <ArtPromptFields cards={cards} onChange={change} settings={settings} />
        {result}
        <Button onClick={onClose} variant="secondary">
          {messages.common.close}
        </Button>
      </Panel>
    </Dialog>
  );
};
