import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import type { EditedImageLayer } from '../types/layer';
import { MaskFields } from './MaskFields';

const setup = (changes: Partial<EditedImageLayer> = {}) => {
  const onChange = vi.fn();
  renderWithDesign(
    <MaskFields
      artboard={{ height: 200, width: 300 }}
      layer={createEditedLayer(changes)}
      onChange={onChange}
    />,
  );
  return onChange;
};
const getSlider = (name: string) => screen.getByRole('slider', { name });
const selectShape = (name: string) =>
  userEvent.selectOptions(screen.getByRole('combobox', { name: 'Shape' }), name);

describe('MaskFields', () => {
  it('shows image settings only with a shape', async () => {
    const onChange = setup();
    expect(screen.queryByRole('slider')).toBeNull();
    await selectShape('Star');

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ mask: 'star', x: 50, y: 50 });
  });

  it('keeps a smaller shape within reach of the artboard', async () => {
    const onChange = setup({ x: 150 });
    await selectShape('Circle');

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ mask: 'circle', x: 134, y: 50 });
  });

  it('moves the image only where a part of it is hidden', () => {
    const onChange = setup({ mask: 'circle' });
    fireEvent.change(getSlider('Image zoom'), { target: { value: '150' } });
    fireEvent.change(getSlider('Image left or right'), { target: { value: '20' } });

    expect(onChange.mock.calls).toEqual([[{ maskZoom: 150 }], [{ maskX: 20 }]]);
    expect(getSlider('Image up or down')).toBeDisabled();
  });

  it('protects a locked layer', () => {
    setup({ isLocked: true, mask: 'heart', maskZoom: 200 });

    expect(screen.getByRole('combobox')).toBeDisabled();
    screen.getAllByRole('slider').forEach((slider) => expect(slider).toBeDisabled());
  });
});
