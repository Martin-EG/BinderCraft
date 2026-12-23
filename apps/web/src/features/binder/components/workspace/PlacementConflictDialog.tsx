import { ConfirmDialog } from '@bindercraft/shared/ui';
import { useCardName } from '@features/cards/hooks/useCardName';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { usePlacementConflict } from '../../hooks/usePlacementConflict';

const getConflictCopy = (messages: Messages) => ({
  replace: {
    title: messages.workspace.replaceTitle,
    describe: messages.workspace.replaceDescription,
    confirm: messages.workspace.replace,
  },
  swap: {
    title: messages.workspace.swapTitle,
    describe: messages.workspace.swapDescription,
    confirm: messages.workspace.swap,
  },
});

export const PlacementConflictDialog = () => {
  const messages = useMessages();
  const { cancel, confirm, conflict } = usePlacementConflict();
  const getCardName = useCardName();
  if (!conflict) return null;

  const copy = getConflictCopy(messages)[conflict.kind];

  return (
    <ConfirmDialog
      cancelLabel={messages.common.cancel}
      confirmLabel={copy.confirm}
      description={copy.describe(
        getCardName(conflict.incomingCardId),
        getCardName(conflict.currentCardId),
      )}
      onCancel={cancel}
      onConfirm={confirm}
      title={copy.title}
    />
  );
};
