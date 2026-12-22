import type { Meta, StoryObj } from '@storybook/react-vite';

import { Dialog } from './Dialog';

const meta = {
  title: 'UI/Dialog',
  component: Dialog,
  args: { title: 'Dialog title', children: 'Dialog content', onClose: () => undefined },
} satisfies Meta<typeof Dialog>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
