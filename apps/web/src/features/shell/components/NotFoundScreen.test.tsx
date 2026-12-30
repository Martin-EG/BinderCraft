import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { getAxeViolations, renderWithDesign } from '@bindercraft/shared/testing';

import { NotFoundScreen } from './NotFoundScreen';

it('explains the missing page and leads back to the binders', async () => {
  const { container } = renderWithDesign(<NotFoundScreen />);

  expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  expect(screen.getByText(/This pocket is empty/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'My binders' })).toHaveAttribute(
    'href',
    '/binders',
  );
  expect(await getAxeViolations(container)).toEqual([]);
});
