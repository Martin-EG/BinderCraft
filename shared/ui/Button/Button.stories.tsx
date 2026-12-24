import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './Button';

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Save changes' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Danger: Story = { args: { variant: 'danger' } };
export const Quiet: Story = { args: { variant: 'quiet' } };
export const Compact: Story = { args: { size: 'compact' } };
export const Disabled: Story = { args: { disabled: true } };
export const Loading: Story = { args: { isLoading: true } };
export const LoadingSecondary: Story = {
  args: { isLoading: true, variant: 'secondary' },
};
export const LoadingCompact: Story = { args: { isLoading: true, size: 'compact' } };
