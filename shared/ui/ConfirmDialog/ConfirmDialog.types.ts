import type { ButtonVariant } from '../Button';

export interface ConfirmDialogProps {
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly confirmVariant?: Extract<ButtonVariant, 'primary' | 'danger'>;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}
