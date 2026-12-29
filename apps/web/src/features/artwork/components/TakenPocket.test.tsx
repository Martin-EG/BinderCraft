import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import { TakenPocket } from './TakenPocket';

const region = [
  { row: 0, column: 0 },
  { row: 1, column: 0 },
];

const setup = (row: number) => {
  const onOpen = vi.fn();
  const view = renderWithCards(
    <TakenPocket
      artwork={{ design: { ...testDesign, region }, previewUrl: 'https://files/art' }}
      artworkNumber={2}
      face={artworkFace}
      geometry={testTemplate.geometry}
      onOpen={onOpen}
      position={{ row, column: 0 }}
    />,
  );
  return { ...view, onOpen };
};

describe('TakenPocket', () => {
  it('shows and opens the artwork that uses the pocket', async () => {
    const { container, onOpen } = setup(0);
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://files/art');
    await userEvent.click(
      screen.getByRole('button', { name: 'Pocket 1, used by artwork 2' }),
    );

    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('keeps a card above the artwork', async () => {
    const { container } = setup(1);

    expect(await screen.findByText('Mossfang')).toBeVisible();
    expect(container.querySelector('img')).toBeNull();
  });
});
