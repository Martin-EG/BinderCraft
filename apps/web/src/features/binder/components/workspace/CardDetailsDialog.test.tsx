import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAxeViolations } from '@bindercraft/shared/testing';
import { usePickedCardStore } from '@features/cards/data/pickedCardStore';
import { pickedCard } from '@features/cards/testing/pickedCard';
import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { CardDetailsDialog } from './CardDetailsDialog';

beforeEach(() => localStorage.clear());

describe('CardDetailsDialog', () => {
  it('lists what is known about the card and its place', async () => {
    const onClose = vi.fn();
    const { container } = renderWithCards(
      <CardDetailsDialog cardId="sample-2" onClose={onClose} place="Leaf 1, pocket 3" />,
    );

    expect(screen.getByRole('dialog', { name: 'Tidewhisk' })).toBeVisible();
    const terms = screen.getAllByRole('term').map(({ textContent }) => textContent);
    const values = screen
      .getAllByRole('definition')
      .map(({ textContent }) => textContent);
    expect(terms).toEqual(['Set', 'Number', 'Place']);
    expect(values).toEqual(['Sample set', '2/8', 'Leaf 1, pocket 3']);
    expect(await getAxeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows the live catalog price of a catalog card', async () => {
    usePickedCardStore.getState().add({ ...pickedCard, id: 'priced' });
    renderWithCards(<CardDetailsDialog cardId="priced" onClose={vi.fn()} place={null} />);

    expect(await screen.findByText('$12.00 (TCGplayer)')).toBeVisible();
    expect(screen.getByText('Price')).toBeVisible();
  });

  it('says that a Spanish card shows an English image', () => {
    const { catalog } = pickedCard;
    usePickedCardStore.getState().add({
      ...pickedCard,
      id: 'spanish',
      catalog: catalog && { ...catalog, language: 'es' },
    });
    renderWithCards(
      <CardDetailsDialog cardId="spanish" onClose={vi.fn()} place={null} />,
    );

    expect(screen.getByText('Image')).toBeVisible();
    expect(screen.getByText('In English')).toBeVisible();
  });

  it('shows no price for a card without a catalog reference', () => {
    renderWithCards(
      <CardDetailsDialog cardId="sample-1" onClose={vi.fn()} place={null} />,
    );

    expect(screen.queryByText('Price')).not.toBeInTheDocument();
  });

  it('opens for a card that is no longer available', async () => {
    renderWithCards(<CardDetailsDialog cardId="gone" onClose={vi.fn()} place={null} />);

    expect(await screen.findByRole('dialog', { name: 'Unknown card' })).toBeVisible();
    expect(screen.queryByRole('term')).not.toBeInTheDocument();
  });
});
