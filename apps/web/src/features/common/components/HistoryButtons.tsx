import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

interface HistoryButtonsProps {
  readonly canRedo: boolean;
  readonly canUndo: boolean;
  readonly redo: () => void;
  readonly undo: () => void;
}

export const HistoryButtons = ({ canRedo, canUndo, redo, undo }: HistoryButtonsProps) => {
  const messages = useMessages();
  return (
    <>
      <Button disabled={!canUndo} onClick={undo} size="compact" variant="secondary">
        {messages.workspace.undo}
      </Button>
      <Button disabled={!canRedo} onClick={redo} size="compact" variant="secondary">
        {messages.workspace.redo}
      </Button>
    </>
  );
};
