import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { TextField } from './TextField';

describe('TextField', () => {
  it('labels the input and emits changes', async () => {
    const onChange = vi.fn();
    const { container } = renderWithDesign(
      <TextField label="Name" onChange={onChange} />,
    );

    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'ab');

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('keeps the name of a hidden label', () => {
    renderWithDesign(<TextField isLabelHidden label="Name" />);

    expect(screen.getByRole('textbox', { name: 'Name' })).toBeVisible();
  });

  it('announces and associates errors', () => {
    renderWithDesign(<TextField error="Enter a name" label="Name" />);

    expect(screen.getByRole('textbox')).toBeInvalid();
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Enter a name');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a name');
  });
});
