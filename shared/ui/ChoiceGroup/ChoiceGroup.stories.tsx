import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { ChoiceGroup } from './ChoiceGroup';

const meta = {
  title: 'UI/ChoiceGroup',
  component: ChoiceGroup,
  args: {
    legend: 'Size',
    value: 'small',
    onChange: () => undefined,
    choices: [
      { value: 'small', label: 'Small', description: 'Four pockets' },
      { value: 'large', label: 'Large', description: 'Nine pockets' },
    ],
  },
  render: function InteractiveChoiceGroup(args) {
    const [value, setValue] = useState(args.value);
    return <ChoiceGroup {...args} onChange={setValue} value={value} />;
  },
} satisfies Meta<typeof ChoiceGroup<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const HiddenLegend: Story = { args: { isLegendHidden: true } };
export const HiddenLabels: Story = {
  args: {
    areLabelsHidden: true,
    choices: [
      { value: 'small', label: 'Small', visual: <span aria-hidden>S</span> },
      { value: 'large', label: 'Large', visual: <span aria-hidden>L</span> },
    ],
  },
};
export const Disabled: Story = { args: { disabled: true } };
