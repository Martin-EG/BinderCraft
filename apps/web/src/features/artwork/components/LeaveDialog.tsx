import { ConfirmDialog } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

interface LeaveDialogProps {
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export const LeaveDialog = ({ onCancel, onConfirm }: LeaveDialogProps) => (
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
