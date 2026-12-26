import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { ChoiceGroup } from './ChoiceGroup';

const choices = [
  { value: 'small', label: 'Small', description: 'Four' },
  { value: 'large', label: 'Large' },
] as const;

describe('ChoiceGroup', () => {
  it('exposes a named radio group and emits the choice', async () => {
    const onChange = vi.fn();
    const { container } = renderWithDesign(
      <ChoiceGroup choices={choices} legend="Size" onChange={onChange} value="small" />,
    );

    expect(screen.getByRole('group', { name: 'Size' })).toBeVisible();
    expect(screen.getByRole('radio', { name: /Small/ })).toBeChecked();

    await userEvent.click(screen.getByRole('radio', { name: 'Large' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith('large');
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('keeps the name of a choice that shows only its visual', () => {
    renderWithDesign(
      <ChoiceGroup
        areLabelsHidden
        choices={choices}
        legend="Size"
        onChange={vi.fn()}
        value="small"
      />,
    );

    expect(screen.getByRole('radio', { name: 'Large' })).toBeEnabled();
    expect(screen.getByTitle('Large')).toBeVisible();
  });

  it('disables every choice', () => {
    renderWithDesign(
      <ChoiceGroup
        choices={choices}
        disabled
        legend="Size"
        onChange={vi.fn()}
        value="small"
      />,
    );

    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled());
  });
});
