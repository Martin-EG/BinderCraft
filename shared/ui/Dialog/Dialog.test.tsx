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
