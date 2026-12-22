import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { RangeField } from './RangeField';

const meta = {
  title: 'UI/RangeField',
  component: RangeField,
  args: {
    label: 'Zoom',
    max: 400,
    min: 100,
    onChange: () => undefined,
    unit: '%',
    value: 150,
  },
  render: function InteractiveRangeField(args) {
    const [value, setValue] = useState(args.value);
    return <RangeField {...args} onChange={setValue} value={value} />;
  },
} satisfies Meta<typeof RangeField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
