import type { Meta, StoryObj } from '@storybook/react-vite';

import { Icon } from './Icon';

const meta = {
  title: 'UI/Icon',
  component: Icon,
  args: { name: 'upload' },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Upload: Story = {};
export const Image: Story = { args: { name: 'image' } };
export const Large: Story = { args: { size: 'large' } };
export const Eye: Story = { args: { name: 'eye' } };
export const EyeOff: Story = { args: { name: 'eyeOff' } };
export const Lock: Story = { args: { name: 'lock' } };
export const Unlock: Story = { args: { name: 'unlock' } };
export const Text: Story = { args: { name: 'text' } };
export const Pencil: Story = { args: { name: 'pencil' } };
export const ChevronDown: Story = { args: { name: 'chevronDown' } };
export const Rotate: Story = { args: { name: 'rotate' } };
