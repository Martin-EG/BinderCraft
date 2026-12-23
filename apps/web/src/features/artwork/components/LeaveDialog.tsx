import { ConfirmDialog } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

interface LeaveDialogProps {
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export const LeaveDialog = ({ onCancel, onConfirm }: LeaveDialogProps) => {
  const messages = useMessages();
  return (
    <ConfirmDialog
      cancelLabel={messages.common.cancel}
      confirmLabel={messages.artwork.leave}
      confirmVariant="danger"
      description={messages.artwork.leaveDescription}
      onCancel={onCancel}
      onConfirm={onConfirm}
      title={messages.artwork.leaveTitle}
    />
  );
};
