import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../Button';
import { DialogActions, DialogForm } from './DialogForm.styles';

const meta = {
  title: 'UI/DialogForm',
  component: DialogForm,
  render: () => (
    <DialogForm>
      <p>Form fields</p>
      <DialogActions>
        <Button variant="secondary">Cancel</Button>
        <Button>Save</Button>
      </DialogActions>
    </DialogForm>
  ),
} satisfies Meta<typeof DialogForm>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
