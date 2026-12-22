import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import type { EditedLayer } from '../types/layer';
import { LayerStyleFields } from './LayerStyleFields';

const setup = (layer: EditedLayer) => {
  const onChange = vi.fn();
  renderWithDesign(<LayerStyleFields layer={layer} onChange={onChange} />);
  return onChange;
};

describe('LayerStyleFields', () => {
  it('changes a background color', () => {
    const onChange = setup(createFillLayer());
    fireEvent.change(screen.getByLabelText('Color'), { target: { value: '#00ff00' } });

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ color: '#00ff00' });
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('adds text settings and protects a locked layer', () => {
    setup(createTextLayer({ isLocked: true }));

    expect(screen.getByRole('textbox', { name: 'Text' })).toHaveValue('Hello');
    expect(screen.getByLabelText('Color')).toBeDisabled();
  });

  it('has nothing for images', () => {
    setup(createEditedLayer());

    expect(screen.queryByLabelText('Color')).toBeNull();
  });
});
