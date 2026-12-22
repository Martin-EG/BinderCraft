import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { FileField } from './FileField';

const file = new File(['content'], 'art.png', { type: 'image/png' });

describe('FileField', () => {
  it('emits the chosen file', async () => {
    const onSelect = vi.fn();
    const { container } = renderWithDesign(
      <FileField accept="image/png" hint="PNG only" label="Image" onSelect={onSelect} />,
    );
    const input = screen.getByLabelText('Image');
    expect(input).toHaveAccessibleDescription('PNG only');

    await userEvent.upload(input, file);

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(file);
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('associates an error with the input', () => {
    renderWithDesign(
      <FileField
        accept="image/png"
        error="File is damaged"
        hint="PNG only"
        label="Image"
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Image')).toBeInvalid();
    expect(screen.getByLabelText('Image')).toHaveAccessibleDescription(
      'PNG only File is damaged',
    );
  });
});
