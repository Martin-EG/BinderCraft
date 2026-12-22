import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { ColorField } from './ColorField';

describe('ColorField', () => {
  it('emits the chosen color', async () => {
    const onChange = vi.fn();
    const { container } = renderWithDesign(
      <ColorField label="Color" onChange={onChange} value="#112233" />,
    );
    fireEvent.change(screen.getByLabelText('Color'), { target: { value: '#ff0000' } });

    expect(onChange).toHaveBeenCalledExactlyOnceWith('#ff0000');
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('can be disabled', () => {
    renderWithDesign(
      <ColorField disabled label="Color" onChange={vi.fn()} value="#112233" />,
    );

    expect(screen.getByLabelText('Color')).toBeDisabled();
  });
});
