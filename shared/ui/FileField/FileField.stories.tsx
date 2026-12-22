import type { Meta, StoryObj } from '@storybook/react-vite';

import { FileField } from './FileField';

const meta = {
  title: 'UI/FileField',
  component: FileField,
  args: {
    accept: 'image/png',
    browseLabel: 'Browse',
    dropLabel: 'Drag an image here',
    hint: 'PNG, up to 30 MB',
    label: 'Image',
    onSelect: () => undefined,
    separatorLabel: 'or',
  },
} satisfies Meta<typeof FileField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = { args: { error: 'This file is damaged.' } };
export const Repeatable: Story = { args: { isRepeatable: true } };
