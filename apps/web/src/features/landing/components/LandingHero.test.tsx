import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { LandingHero } from './LandingHero';

it('shows the binder, the form and what people agree to', () => {
  renderFeature(<LandingHero />);

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'What if your binder looked like this?',
    }),
  ).toBeVisible();
  expect(screen.getByRole('form', { name: 'Join the beta waitlist' })).toBeVisible();
  expect(screen.getByText(/you agree to receive emails/)).toBeVisible();
  expect(screen.getByRole('link', { name: /^Privacy/ })).toHaveAttribute(
    'href',
    '/privacy',
  );
  expect(screen.getByRole('link', { name: 'I already have an account' })).toHaveAttribute(
    'href',
    '/login',
  );
});
