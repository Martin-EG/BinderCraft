import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import type { EditedLayer } from '../types/layer';
import { LayerFields } from './LayerFields';

const setup = (overrides: Partial<EditedLayer> = {}) => {
  const onChange = vi.fn();
  renderWithDesign(
    <LayerFields
      artboard={{ height: 200, width: 300 }}
      layer={createEditedLayer(overrides)}
      onChange={onChange}
    />,
  );
  return onChange;
};
const slide = (name: string, value: string) =>
  fireEvent.change(screen.getByRole('slider', { name }), { target: { value } });

describe('LayerFields', () => {
  it.each([
    ['Horizontal position', '-20', { x: -20 }],
    ['Vertical position', '130', { y: 130 }],
    ['Rotation', '-90', { rotation: -90 }],
    ['Opacity', '30', { opacity: 30 }],
  ])('changes %s', (name, value, changes) => {
    const onChange = setup();
    slide(name, value);

    expect(onChange).toHaveBeenCalledExactlyOnceWith(changes);
  });

  it('keeps a layer within reach when it shrinks', () => {
    const onChange = setup({ x: 150 });
    slide('Size', '20');

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ scale: 20, x: 110, y: 50 });
  });

  it('shows whole numbers and protects a locked layer', () => {
    setup({ isLocked: true, x: 41.6 });
    const position = screen.getByRole('slider', { name: 'Horizontal position' });

    expect(position).toHaveValue('42');
    expect(position).toBeDisabled();
  });
});
