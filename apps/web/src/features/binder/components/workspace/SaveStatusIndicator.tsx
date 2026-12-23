import { Button } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { useSaveStatus } from '../../hooks/useSaveStatus';
import { StatusText } from './SaveStatusIndicator.styles';

interface SaveStatusIndicatorProps {
  readonly onReload: () => void;
}

const getStatusLabels = (messages: Messages) => ({
  saved: messages.workspace.saved,
  saving: messages.workspace.saving,
  error: messages.workspace.saveError,
  conflict: messages.workspace.conflict,
});

export const SaveStatusIndicator = ({ onReload }: SaveStatusIndicatorProps) => {
  const messages = useMessages();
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
        {getStatusLabels(messages)[status]}
      </StatusText>
      {recoveryButton}
    </>
  );
};
