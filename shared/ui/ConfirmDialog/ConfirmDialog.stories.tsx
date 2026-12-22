import type { Meta, StoryObj } from '@storybook/react-vite';

import { ConfirmDialog } from './ConfirmDialog';

const meta = {
  title: 'UI/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    title: 'Apply changes?',
    description: 'The current version will be replaced.',
    confirmLabel: 'Apply',
    cancelLabel: 'Cancel',
    onConfirm: () => undefined,
    onCancel: () => undefined,
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Destructive: Story = {
  args: { title: 'Delete it?', confirmLabel: 'Delete', confirmVariant: 'danger' },
};
