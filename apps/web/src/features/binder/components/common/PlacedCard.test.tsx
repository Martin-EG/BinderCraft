import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderFeature } from '../../testing/renderFeature';
import { PlacedCard } from './PlacedCard';

it('shows the stored card or a missing card', async () => {
  localStorage.clear();
  renderFeature(
    <>
      <PlacedCard cardId="sample-1" />
      <PlacedCard cardId="missing" />
    </>,
  );

  expect(await screen.findByText('Mossfang')).toBeVisible();
  expect(screen.getByText('Unknown card')).toBeVisible();
});
