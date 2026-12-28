import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { CheckGroup } from './CheckGroup';

const options = [
  { value: 'first', label: 'Pocket 1' },
  { value: 'second', label: 'Pocket 2' },
];
const setup = (props: Partial<ComponentProps<typeof CheckGroup>> = {}) => {
  const onToggle = vi.fn();
  const view = renderWithDesign(
    <CheckGroup
      legend="Show in"
      onToggle={onToggle}
      options={options}
      values={['first']}
      {...props}
    />,
  );
  return { ...view, onToggle };
};
const getBox = (name: string) => screen.getByRole('checkbox', { name });

describe('CheckGroup', () => {
  it('exposes a named group and emits the changed option', async () => {
    const { container, onToggle } = setup();

    expect(screen.getByRole('group', { name: 'Show in' })).toBeVisible();
    expect(getBox('Pocket 1')).toBeChecked();
    expect(getBox('Pocket 2')).not.toBeChecked();
    await userEvent.click(getBox('Pocket 1'));
    await userEvent.click(getBox('Pocket 2'));

    expect(onToggle.mock.calls).toEqual([['first'], ['second']]);
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('keeps the last option of a required group', () => {
    setup({ isRequired: true });

    expect(getBox('Pocket 1')).toBeDisabled();
    expect(getBox('Pocket 2')).toBeEnabled();
  });

  it('disables every option', () => {
    setup({ disabled: true });

    screen.getAllByRole('checkbox').forEach((box) => expect(box).toBeDisabled());
  });
});
