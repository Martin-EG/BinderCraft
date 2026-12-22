import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { SelectField } from './SelectField';

const options = [
  { label: 'English', value: 'en' },
  { label: 'Español', value: 'es' },
] as const;

it('emits the chosen value', async () => {
  const onChange = vi.fn();
  const { container } = renderWithDesign(
    <SelectField label="Language" onChange={onChange} options={options} value="en" />,
  );
  const select = screen.getByRole('combobox', { name: 'Language' });
  expect(select).toHaveValue('en');
  await userEvent.selectOptions(select, 'Español');

  expect(onChange).toHaveBeenCalledExactlyOnceWith('es');
  expect(await getAxeViolations(container)).toEqual([]);
});
