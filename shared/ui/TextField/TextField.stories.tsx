import type { Meta, StoryObj } from '@storybook/react-vite';

import { TextField } from './TextField';

const meta = {
  title: 'UI/TextField',
  component: TextField,
  args: { label: 'Name', placeholder: 'Favorites' },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = { args: { error: 'Enter a name' } };
export const HiddenLabel: Story = { args: { isLabelHidden: true } };
export const Disabled: Story = { args: { disabled: true } };
