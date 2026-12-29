import { ConfirmDialog } from '@bindercraft/shared/ui';
import { useCardName } from '@features/cards/hooks/useCardName';
import { useMessages } from '@i18n/useMessages';

import { describeConflict } from '../../data/describeConflict';
import { usePlacementConflict } from '../../hooks/usePlacementConflict';

export const PlacementConflictDialog = () => {
  const messages = useMessages();
  const { cancel, confirm, conflict } = usePlacementConflict();
  const getCardName = useCardName();
  if (!conflict) return null;

  const copy = describeConflict(messages, conflict, getCardName);

  return (
    <ConfirmDialog
      cancelLabel={messages.common.cancel}
      confirmLabel={copy.confirm}
      description={copy.description}
      onCancel={cancel}
      onConfirm={confirm}
      title={copy.title}
    />
  );
};
