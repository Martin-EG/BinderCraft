import { Button } from '../Button';
import { Dialog } from '../Dialog';
import { ConfirmActions, ConfirmDescription } from './ConfirmDialog.styles';
import type { ConfirmDialogProps } from './ConfirmDialog.types';

export const ConfirmDialog = ({
  cancelLabel,
  confirmLabel,
  confirmVariant = 'primary',
  description,
  onCancel,
  onConfirm,
  title,
}: ConfirmDialogProps) => (
  <Dialog onClose={onCancel} title={title}>
    <ConfirmDescription>{description}</ConfirmDescription>
    <ConfirmActions>
      <Button onClick={onCancel} variant="secondary">
        {cancelLabel}
      </Button>
      <Button onClick={onConfirm} variant={confirmVariant}>
        {confirmLabel}
      </Button>
    </ConfirmActions>
  </Dialog>
);
