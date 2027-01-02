import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { MissingBinder } from './MissingBinder';

it('shows an empty pocket and leads back to the binders', async () => {
  const { container } = renderWithDesign(<MissingBinder />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'Binder not found' }),
  ).toBeVisible();
  expect(screen.getByText(/may have been deleted/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'My binders' })).toHaveAttribute(
    'href',
    '/binders',
  );
  expect(container).toHaveTextContent('???');
  expect(await getAxeViolations(container)).toEqual([]);
});
