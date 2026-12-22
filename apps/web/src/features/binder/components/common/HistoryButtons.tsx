import { Button } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

interface HistoryButtonsProps {
  readonly canRedo: boolean;
  readonly canUndo: boolean;
  readonly redo: () => void;
  readonly undo: () => void;
}

export const HistoryButtons = ({ canRedo, canUndo, redo, undo }: HistoryButtonsProps) => (
  <>
    <Button disabled={!canUndo} onClick={undo} size="compact" variant="secondary">
      {messages.workspace.undo}
    </Button>
    <Button disabled={!canRedo} onClick={redo} size="compact" variant="secondary">
      {messages.workspace.redo}
    </Button>
  </>
);
