import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { ViewerControls } from './ViewerControls';

const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

describe('ViewerControls', () => {
  it('offers every camera action as a button', async () => {
    const handlers = {
      onPan: vi.fn(),
      onReset: vi.fn(),
      onToggle: vi.fn(),
      onZoom: vi.fn(),
    };
    renderWithDesign(<ViewerControls isOpen isZoomed={false} {...handlers} />);
    expect(screen.queryByRole('button', { name: 'Move left' })).toBeNull();
    await click('Zoom in');
    await click('Zoom out');
    await click('Reset view');
    await click('Close binder');

    expect(handlers.onZoom.mock.calls).toEqual([[1.25], [0.8]]);
    expect(handlers.onReset).toHaveBeenCalledOnce();
    expect(handlers.onToggle).toHaveBeenCalledOnce();
  });

  it('can reopen the binder', () => {
    const handlers = {
      onPan: vi.fn(),
      onReset: vi.fn(),
      onToggle: vi.fn(),
      onZoom: vi.fn(),
    };
    renderWithDesign(<ViewerControls isOpen={false} isZoomed={false} {...handlers} />);

    expect(screen.getByRole('button', { name: 'Open binder' })).toBeVisible();
  });

  it('moves the view with buttons while zoomed in', async () => {
    const onPan = vi.fn();
    renderWithDesign(
      <ViewerControls
        isOpen
        isZoomed
        onPan={onPan}
        onReset={vi.fn()}
        onToggle={vi.fn()}
        onZoom={vi.fn()}
      />,
    );
    await click('Move left');
    await click('Move down');

    expect(onPan.mock.calls).toEqual([[{ x: -1, y: 0 }], [{ x: 0, y: -1 }]]);
  });
});
