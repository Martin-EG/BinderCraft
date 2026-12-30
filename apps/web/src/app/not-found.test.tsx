import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import NotFoundPage from './not-found';

it('leads back to the binders', () => {
  renderWithDesign(<NotFoundPage />);

  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  expect(screen.getByRole('link')).toHaveAttribute('href', '/binders');
});
