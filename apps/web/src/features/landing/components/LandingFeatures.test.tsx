import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { LandingFeatures } from './LandingFeatures';

it('explains the steps from planning to printing with pictures', () => {
  renderFeature(<LandingFeatures />);

  expect(
    screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent),
  ).toEqual([
    'Plan every page before you sleeve a card',
    'Spread one picture across the pockets',
    'See it from every angle in 3D',
    'Print your art and cut it out',
  ]);
  expect(screen.getAllByRole('img')).toHaveLength(4);
});

it('says that the sizes have not been checked with real binders', () => {
  renderFeature(<LandingFeatures />);

  expect(screen.getByText(/not checked against real binders/)).toBeVisible();
});
