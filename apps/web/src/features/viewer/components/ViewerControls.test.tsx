import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { ViewerControls } from './ViewerControls';

const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

describe('ViewerControls', () => {
  it('offers every camera action as a button', async () => {
    const handlers = { onReset: vi.fn(), onToggle: vi.fn(), onZoom: vi.fn() };
    renderWithDesign(<ViewerControls isOpen {...handlers} />);
    await click('Zoom in');
    await click('Zoom out');
    await click('Reset view');
    await click('Close binder');

    expect(handlers.onZoom.mock.calls).toEqual([[1.25], [0.8]]);
    expect(handlers.onReset).toHaveBeenCalledOnce();
    expect(handlers.onToggle).toHaveBeenCalledOnce();
  });

  it('can reopen the binder', () => {
    const handlers = { onReset: vi.fn(), onToggle: vi.fn(), onZoom: vi.fn() };
    renderWithDesign(<ViewerControls isOpen={false} {...handlers} />);

    expect(screen.getByRole('button', { name: 'Open binder' })).toBeVisible();
  });
});
