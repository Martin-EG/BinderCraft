import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import { useVisibleItems } from '../hooks/useVisibleItems';
import { VisibleItemsSummary } from './VisibleItemsSummary';

vi.mock('../hooks/useVisibleItems', () => ({ useVisibleItems: vi.fn() }));

const renderSummary = (artworks: number, cards: number, photos: number) => {
  vi.mocked(useVisibleItems).mockReturnValue({ artworks, cards, photos });
  renderFeature(<VisibleItemsSummary />);
  return screen.getAllByRole('listitem').map(({ textContent }) => textContent);
};

afterEach(() => vi.resetAllMocks());

describe('VisibleItemsSummary', () => {
  it('names photos and artwork that become visible', () => {
    expect(renderSummary(1, 1, 1)).toEqual([
      'The binder name, cover and every page',
      '1 card with name, set details and picture',
      '1 photo that you added',
      '1 artwork, including parts cropped out of the pockets',
    ]);
    expect(screen.getByText(/cannot see your email/)).toBeVisible();
  });

  it('leaves out what the binder does not have', () => {
    expect(renderSummary(0, 2, 0)).toHaveLength(2);
  });
});
