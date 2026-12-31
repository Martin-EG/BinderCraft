import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { LandingFooter } from './LandingFooter';

it('leads to the form, the sign in and the legal pages', () => {
  renderFeature(<LandingFooter />);
  const addresses = screen
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')]);

  expect(addresses).toEqual([
    ['Join the beta waitlist', '#waitlist'],
    ['Sign in', '/login'],
    ['Privacy and how to delete your email', '/privacy'],
    ['Terms', '/terms'],
    ['Help', '/support'],
  ]);
});

it('says that the project is independent', () => {
  renderFeature(<LandingFooter />);

  expect(screen.getByText(/not affiliated with/)).toHaveTextContent(
    'The Pokémon Company',
  );
});
