import type { Meta, StoryObj } from '@storybook/react-vite';

import { Notice } from './Notice.styles';

const meta = {
  title: 'UI/Notice',
  component: Notice,
  args: { children: 'The changes could not be saved.', role: 'alert' },
} satisfies Meta<typeof Notice>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
