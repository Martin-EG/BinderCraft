import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import type { EditedImageLayer } from '../types/layer';
import { LayerItem } from './LayerItem';

const setup = (overrides: Partial<EditedImageLayer> = {}) => {
  const handlers = { onChange: vi.fn(), onSelect: vi.fn() };
  renderWithDesign(
    <ul>
      <LayerItem isSelected layer={createEditedLayer(overrides)} {...handlers} />
    </ul>,
  );
  return handlers;
};
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

describe('LayerItem', () => {
  it('selects, hides and locks a layer', async () => {
    const { onChange, onSelect } = setup();
    expect(screen.getByRole('button', { name: 'art.png' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await click('art.png');
    await click('Hide art.png');
    await click('Lock art.png');

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onChange.mock.calls).toEqual([[{ isVisible: false }], [{ isLocked: true }]]);
  });

  it('shows and unlocks a layer without a name', async () => {
    const { onChange } = setup({ isLocked: true, isVisible: false, name: '' });
    await click('Show Image');
    await click('Unlock Image');

    expect(onChange.mock.calls).toEqual([[{ isVisible: true }], [{ isLocked: false }]]);
  });
});
