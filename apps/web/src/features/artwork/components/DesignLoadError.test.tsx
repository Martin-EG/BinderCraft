import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { DesignLoadError } from './DesignLoadError';

it('explains the failure and leads back to the binder', () => {
  renderWithDesign(<DesignLoadError binderId="1" />);

  expect(
    screen.getByRole('heading', { name: 'This design could not be opened' }),
  ).toBeVisible();
  expect(screen.getByRole('link')).toHaveAttribute('href', '/binders/1');
});
