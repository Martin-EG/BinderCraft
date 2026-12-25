import type { Meta, StoryObj } from '@storybook/react-vite';

import { Sheet } from './Sheet';

const meta = {
  title: 'UI/Sheet',
  component: Sheet,
  args: {
    children: 'Sheet content',
    closeLabel: 'Close',
    isOpen: true,
    onClose: () => undefined,
    title: 'Sheet title',
  },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Expandable: Story = {
  args: { expansion: { collapseLabel: 'Show less', expandLabel: 'Show more' } },
};
