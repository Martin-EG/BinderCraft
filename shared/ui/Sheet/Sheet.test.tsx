import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { Sheet } from './Sheet';

const expansion = { collapseLabel: 'Show less', expandLabel: 'Show more' };
const drag = (distance: number) => {
  fireEvent.pointerDown(screen.getByRole('heading'), {
    button: 0,
    clientY: 300,
    isPrimary: true,
  });
  fireEvent.pointerUp(window, { clientY: 300 + distance, isPrimary: true });
};

describe('Sheet', () => {
  it('opens as a named panel that closes with its button or Escape', async () => {
    const onClose = vi.fn();
    const { container } = renderWithDesign(
      <Sheet closeLabel="Close" isOpen onClose={onClose} title="Cards">
        Content
      </Sheet>,
    );
    expect(screen.getByRole('dialog', { name: 'Cards' })).toHaveTextContent('Content');
    expect(await getAxeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('keeps its hidden content while it is closed', () => {
    renderWithDesign(
      <Sheet closeLabel="Close" isOpen={false} onClose={vi.fn()} title="Cards">
        Content
      </Sheet>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Content')).not.toBeVisible();
  });

  it('expands and collapses by button or by dragging', async () => {
    const onClose = vi.fn();
    renderWithDesign(
      <Sheet
        closeLabel="Close"
        expansion={expansion}
        isOpen
        onClose={onClose}
        title="Cards"
      >
        Content
      </Sheet>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(screen.getByRole('button', { name: 'Show less' })).toBeVisible();

    drag(100);
    expect(onClose).not.toHaveBeenCalled();
    drag(-100);
    expect(screen.getByRole('button', { name: 'Show less' })).toBeVisible();
    drag(100);
    drag(100);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('leaves Escape to a dialog opened from it', () => {
    const onClose = vi.fn();
    renderWithDesign(
      <Sheet closeLabel="Close" isOpen onClose={onClose} title="Cards">
        <dialog open>
          <button type="button">Save</button>
        </dialog>
      </Sheet>,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: 'Save' }), { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
  });
});
