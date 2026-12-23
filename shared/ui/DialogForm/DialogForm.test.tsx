import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FormEvent } from 'react';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '../../testing';
import { Button } from '../Button';
import { DialogActions, DialogForm } from './DialogForm.styles';

it('submits from its actions', async () => {
  const submit = vi.fn((event: FormEvent) => event.preventDefault());
  renderWithDesign(
    <DialogForm onSubmit={submit}>
      <DialogActions>
        <Button type="submit">Save</Button>
      </DialogActions>
    </DialogForm>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(submit).toHaveBeenCalledOnce();
});
