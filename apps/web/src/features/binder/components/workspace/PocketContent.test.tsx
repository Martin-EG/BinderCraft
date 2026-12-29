import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { testFit } from '../../testing/pocketFit';
import { PocketContent } from './PocketContent';

const content = {
  artwork: null,
  cardId: null,
  fit: testFit,
  isLoading: false,
  number: 4,
};

describe('PocketContent', () => {
  it('shows a card before artwork, and artwork before the number', () => {
    const artwork = <p>Artwork</p>;
    const { rerender } = renderWithCards(
      <PocketContent {...content} artwork={artwork} cardId="sample-1" />,
    );
    expect(screen.getByText('Mossfang')).toBeVisible();
    expect(screen.queryByText('Artwork')).toBeNull();

    rerender(<PocketContent {...content} artwork={artwork} />);
    expect(screen.getByText('Artwork')).toBeVisible();

    rerender(<PocketContent {...content} />);
    expect(screen.getByText('4')).toBeVisible();
  });

  it('shows a placeholder while artwork loads', () => {
    const { container } = renderWithCards(<PocketContent {...content} isLoading />);

    expect(container.querySelector('[data-skeleton]')).toBeVisible();
  });
});
