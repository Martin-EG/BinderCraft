import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { CheckGroup } from './CheckGroup';

const meta = {
  title: 'UI/CheckGroup',
  component: CheckGroup,
  args: {
    legend: 'Show in',
    onToggle: () => undefined,
    options: [
      { value: 'first', label: 'Pocket 1' },
      { value: 'second', label: 'Pocket 2' },
    ],
    values: ['first'],
  },
  render: function InteractiveCheckGroup(args) {
    const [values, setValues] = useState(args.values);
    const toggle = (value: string) =>
      setValues(
        values.includes(value)
          ? values.filter((candidate) => candidate !== value)
          : [...values, value],
      );
    return <CheckGroup {...args} onToggle={toggle} values={values} />;
  },
} satisfies Meta<typeof CheckGroup<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Required: Story = { args: { isRequired: true } };
export const Disabled: Story = { args: { disabled: true } };
