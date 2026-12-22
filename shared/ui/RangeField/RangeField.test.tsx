import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { RangeField } from './RangeField';

describe('RangeField', () => {
  it('names the slider and emits numbers', async () => {
    const onChange = vi.fn();
    const { container } = renderWithDesign(
      <RangeField
        label="Zoom"
        max={400}
        min={100}
        onChange={onChange}
        unit="%"
        value={150}
      />,
    );
    const slider = screen.getByRole('slider', { name: 'Zoom' });
    expect(slider).toHaveAttribute('aria-valuetext', '150%');

    fireEvent.change(slider, { target: { value: '200' } });

    expect(onChange).toHaveBeenCalledExactlyOnceWith(200);
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('supports a disabled state', () => {
    renderWithDesign(
      <RangeField disabled label="Zoom" max={2} min={1} onChange={vi.fn()} value={1} />,
    );

    expect(screen.getByRole('slider')).toBeDisabled();
  });
});
