import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import ErrorPage from './error';

it('offers another try', async () => {
  const retry = vi.fn();
  renderWithDesign(<ErrorPage retry={retry} />);
  expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledOnce();
});
