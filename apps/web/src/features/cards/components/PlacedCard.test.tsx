import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithCards } from '../testing/renderWithCards';
import { PlacedCard } from './PlacedCard';

it('shows the stored card or a missing card', async () => {
  localStorage.clear();
  const { container } = renderWithCards(
    <>
      <PlacedCard cardId="sample-1" />
      <PlacedCard cardId="missing" />
    </>,
  );

  expect(screen.getByText('Mossfang')).toBeVisible();
  expect(container.querySelector('[data-skeleton]')).toBeVisible();
  expect(await screen.findByText('Unknown card')).toBeVisible();
  expect(container.querySelector('[data-skeleton]')).toBeNull();
});
