import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { catalogSets } from '../testing/catalogFixture';
import { CatalogFilterFields } from './CatalogFilterFields';

it('changes one filter at a time and clears the set with the language', async () => {
  const onChange = vi.fn();
  const filters = { language: 'en', query: 'spark', setId: 'old' } as const;
  renderWithDesign(
    <CatalogFilterFields filters={filters} onChange={onChange} sets={catalogSets} />,
  );
  const choose = (name: string, option: string) =>
    userEvent.selectOptions(screen.getByRole('combobox', { name }), option);

  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'nova' } });
  expect(onChange).toHaveBeenLastCalledWith({ ...filters, query: 'nova' });
  await choose('Set', 'New set');
  expect(onChange).toHaveBeenLastCalledWith({ ...filters, setId: 'new' });
  await choose('Card language', 'Español');
  expect(onChange).toHaveBeenLastCalledWith({ ...filters, language: 'es', setId: '' });
});
