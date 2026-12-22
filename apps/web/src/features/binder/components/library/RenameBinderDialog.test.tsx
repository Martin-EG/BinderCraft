import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { RenameBinderDialog } from './RenameBinderDialog';

describe('RenameBinderDialog', () => {
  it('requires a valid name before submitting', async () => {
    const onRename = vi.fn();
    renderWithDesign(
      <RenameBinderDialog currentName="Old" onCancel={vi.fn()} onRename={onRename} />,
    );
    const field = screen.getByRole('textbox', { name: 'Binder name' });

    await userEvent.clear(field);
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('alert')).toBeVisible();
    expect(onRename).not.toHaveBeenCalled();

    await userEvent.type(field, 'New{Enter}');
    expect(onRename).toHaveBeenCalledExactlyOnceWith('New');
  });
});
