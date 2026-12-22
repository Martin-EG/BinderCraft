import type { Meta, StoryObj } from '@storybook/react-vite';

import { SelectField } from './SelectField';

const meta = {
  title: 'UI/SelectField',
  component: SelectField,
  args: {
    label: 'Language',
    onChange: () => undefined,
    options: [
      { label: 'English', value: 'en' },
      { label: 'Español', value: 'es' },
    ],
    value: 'en',
  },
} satisfies Meta<typeof SelectField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
