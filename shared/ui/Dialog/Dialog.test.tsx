import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { Dialog } from './Dialog';

describe('Dialog', () => {
  it('opens as a named dialog', async () => {
    const { container } = renderWithDesign(
      <Dialog onClose={vi.fn()} title="Rename">
        Content
      </Dialog>,
    );

    expect(screen.getByRole('dialog', { name: 'Rename' })).toHaveTextContent('Content');
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('closes while it is still on the page so that focus can return', () => {
    let wasConnected = false;
    const close = vi
      .spyOn(HTMLDialogElement.prototype, 'close')
      .mockImplementation(function close(this: HTMLDialogElement) {
        wasConnected = this.isConnected;
      });
    const { unmount } = renderWithDesign(
      <Dialog onClose={vi.fn()} title="Rename">
        Content
      </Dialog>,
    );
    unmount();
    close.mockRestore();

    expect(wasConnected).toBe(true);
  });

  it('delegates Escape to the owner', () => {
    const onClose = vi.fn();
    renderWithDesign(
      <Dialog onClose={onClose} title="Rename">
        Content
      </Dialog>,
    );

    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.getByRole('dialog')).toBeVisible();
  });
});
