import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createTextLayer } from '../testing/createTextLayer';
import type { EditedImageLayer } from '../types/layer';
import { LayerSettingsPanel } from './LayerSettingsPanel';

const idleStack: ComponentProps<typeof LayerSettingsPanel>['stack'] = {
  canMoveDown: false,
  canMoveUp: false,
  change: vi.fn(),
  duplicate: vi.fn(),
  isFull: false,
  move: vi.fn(),
  remove: vi.fn(),
};

const setup = (
  layer: Partial<EditedImageLayer> = {},
  overrides: Partial<ComponentProps<typeof LayerSettingsPanel>['stack']> = {},
) => {
  const stack = {
    canMoveDown: true,
    canMoveUp: true,
    change: vi.fn(),
    duplicate: vi.fn(),
    isFull: false,
    move: vi.fn(),
    remove: vi.fn(),
    ...overrides,
  };
  const view = renderWithDesign(
    <LayerSettingsPanel
      artboard={{ height: 200, width: 300 }}
      layer={createEditedLayer(layer)}
      stack={stack}
    />,
  );
  return { ...view, stack };
};
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

describe('LayerSettingsPanel', () => {
  it('changes, orders, copies and deletes the layer', async () => {
    const { container, stack } = setup();
    fireEvent.change(screen.getByRole('slider', { name: 'Opacity' }), {
      target: { value: '30' },
    });
    await click('Fill the area');
    await click('Move up');
    await click('Move down');
    await click('Duplicate');
    await click('Delete layer');

    expect(vi.mocked(stack.change).mock.calls).toEqual([
      ['layer', { opacity: 30 }],
      ['layer', { rotation: 0, scale: 100, x: 50, y: 50 }],
    ]);
    expect(vi.mocked(stack.move).mock.calls).toEqual([[1], [-1]]);
    expect(stack.duplicate).toHaveBeenCalledOnce();
    expect(stack.remove).toHaveBeenCalledOnce();
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('protects a locked layer', () => {
    setup({ isLocked: true });

    expect(screen.getByText('Unlock this layer to change it.')).toBeVisible();
    expect(screen.getByRole('slider', { name: 'Size' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Fill the area' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Delete layer' })).toBeDisabled();
  });

  it('disables actions that are not possible', () => {
    setup({}, { canMoveDown: false, canMoveUp: false, isFull: true });

    ['Move up', 'Move down', 'Duplicate'].forEach((name) =>
      expect(screen.getByRole('button', { name })).toBeDisabled(),
    );
  });

  it('edits text without an option to fill the area', () => {
    const change = vi.fn();
    renderWithDesign(
      <LayerSettingsPanel
        artboard={{ height: 200, width: 300 }}
        layer={createTextLayer()}
        stack={{ ...idleStack, change }}
      />,
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Text' }), {
      target: { value: 'Hi' },
    });

    expect(change).toHaveBeenCalledExactlyOnceWith('text', { content: 'Hi' });
    expect(screen.getByRole('heading', { name: 'Settings for Hello' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Fill the area' })).toBeNull();
  });
});
