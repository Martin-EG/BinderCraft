import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColorField } from './ColorField';

const meta = {
  title: 'UI/ColorField',
  component: ColorField,
  args: { label: 'Color', onChange: () => undefined, value: '#2f4bd0' },
} satisfies Meta<typeof ColorField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
