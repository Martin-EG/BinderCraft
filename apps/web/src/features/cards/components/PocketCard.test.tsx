import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithCards } from '../testing/renderWithCards';
import { PocketCard } from './PocketCard';

it('keeps the size of the card in a larger pocket', () => {
  const { container } = renderWithCards(
    <PocketCard aperture={{ width: 132, height: 91 }} cardId="sample-1" />,
  );

  expect(screen.getByText('Mossfang')).toBeVisible();
  expect(container.querySelector('span')).toHaveStyle({ left: '25%', width: '50%' });
});
