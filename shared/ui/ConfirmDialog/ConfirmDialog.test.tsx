import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { ConfirmDialog } from './ConfirmDialog';

const setup = () => {
  const onCancel = vi.fn();
  const onConfirm = vi.fn();
  const view = renderWithDesign(
    <ConfirmDialog
      cancelLabel="Keep"
      confirmLabel="Delete"
      confirmVariant="danger"
      description="This cannot be undone."
      onCancel={onCancel}
      onConfirm={onConfirm}
      title="Delete binder?"
    />,
  );
  return { ...view, onCancel, onConfirm };
};

describe('ConfirmDialog', () => {
  it('confirms once', async () => {
    const { container, onCancel, onConfirm } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).not.toHaveBeenCalled();
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('cancels without confirming', async () => {
    const { onCancel, onConfirm } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Keep' }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
