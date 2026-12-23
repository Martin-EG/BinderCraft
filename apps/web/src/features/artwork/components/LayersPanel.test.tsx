import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';
import { createImageFile } from '@features/images/testing/createImageFile';

import { createEditedLayer } from '../testing/createEditedLayer';
import { LayersPanel } from './LayersPanel';

const bottom = createEditedLayer({ id: 'bottom', name: 'bottom.png' });
const top = createEditedLayer({ id: 'top', name: 'top.png' });

const setup = (
  stack: Partial<ComponentProps<typeof LayersPanel>['stack']> = {},
  error: ComponentProps<typeof LayersPanel>['error'] = null,
) => {
  const handlers = {
    addFill: vi.fn(),
    addText: vi.fn(),
    change: vi.fn(),
    onAdd: vi.fn(),
    select: vi.fn(),
  };
  const { onAdd, ...stackHandlers } = handlers;
  const view = renderWithDesign(
    <LayersPanel
      error={error}
      onAdd={onAdd}
      stack={{
        ...stackHandlers,
        isFull: false,
        layers: [bottom, top],
        selected: top,
        ...stack,
      }}
    />,
  );
  return { ...handlers, ...view };
};

describe('LayersPanel', () => {
  it('lists the top layer first and changes the right layer', async () => {
    const { change, container, select } = setup();
    const names = screen.getAllByRole('listitem').map(({ textContent }) => textContent);
    expect(names).toEqual(['top.png', 'bottom.png']);

    await userEvent.click(screen.getByRole('button', { name: 'bottom.png' }));
    await userEvent.click(screen.getByRole('button', { name: 'Hide bottom.png' }));
    expect(select).toHaveBeenCalledExactlyOnceWith('bottom');
    expect(change).toHaveBeenCalledExactlyOnceWith('bottom', { isVisible: false });
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('adds every kind of layer until the limit', async () => {
    const { addFill, addText, onAdd } = setup({ layers: [], selected: null }, 'total');
    await userEvent.click(screen.getByRole('button', { name: 'Add text' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add background color' }));
    expect(addText).toHaveBeenCalledOnce();
    expect(addFill).toHaveBeenCalledOnce();
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent('too large to use together');
    const file = createImageFile();
    await userEvent.upload(screen.getByLabelText('Add an image'), file);

    expect(onAdd).toHaveBeenCalledExactlyOnceWith(file);
  });

  it('explains the limit', () => {
    setup({ isFull: true });

    expect(screen.getByText('A design can have up to 8 layers.')).toBeVisible();
    expect(screen.queryByLabelText('Add an image')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Add text' })).toBeNull();
  });
});
