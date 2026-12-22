import { Button } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { useSaveStatus } from '../../hooks/useSaveStatus';
import { StatusText } from './SaveStatusIndicator.styles';

interface SaveStatusIndicatorProps {
  readonly onReload: () => void;
}

const statusLabels = {
  saved: messages.workspace.saved,
  saving: messages.workspace.saving,
  error: messages.workspace.saveError,
  conflict: messages.workspace.conflict,
};

export const SaveStatusIndicator = ({ onReload }: SaveStatusIndicatorProps) => {
  const { retry, status } = useSaveStatus();
  const recoveries = {
    saved: null,
    saving: null,
    error: { label: messages.workspace.retry, run: retry },
    conflict: { label: messages.workspace.reload, run: onReload },
  };
  const recovery = recoveries[status];
  const recoveryButton = recovery ? (
    <Button onClick={recovery.run} size="compact" variant="secondary">
      {recovery.label}
    </Button>
  ) : null;

  return (
    <>
      <StatusText $needsAttention={recovery !== null} role="status">
        {statusLabels[status]}
      </StatusText>
      {recoveryButton}
    </>
  );
};
