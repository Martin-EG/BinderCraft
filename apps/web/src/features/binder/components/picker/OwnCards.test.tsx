import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { cardRepository } from '@features/cards/data/cardRepository';
import { photoCard } from '@features/cards/testing/photoCard';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { saveNumberedCards } from '@features/cards/testing/saveNumberedCards';
import { saveSampleCards } from '@features/cards/testing/saveSampleCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';
import { LocaleProvider } from '@i18n/LocaleProvider';

import { OwnCards } from './OwnCards';

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open(buildBinder());
});

describe('OwnCards', () => {
  it('filters and toggles a card', async () => {
    await saveSampleCards();
    const { container } = renderWithCards(<OwnCards />);
    await screen.findByRole('button', { name: /^Mossfang/ });
    expect(await getAxeViolations(container)).toEqual([]);

    await userEvent.type(screen.getByRole('searchbox'), 'tide');
    expect(screen.queryByRole('button', { name: /^Mossfang/ })).not.toBeInTheDocument();

    const card = screen.getByRole('button', { name: /^Tidewhisk/ });
    await userEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'false');
  });

  it('adds a card that the search cannot find', async () => {
    await saveSampleCards();
    renderWithCards(<OwnCards />);
    await screen.findByRole('button', { name: /^Mossfang/ });
    await userEvent.type(screen.getByRole('searchbox'), 'Nova');
    expect(await screen.findByText('No cards match. Add it above.')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Add a card' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Card name' }), 'Nova');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('button', { name: /^Nova/ })).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('offers to add a card before the list', async () => {
    await saveSampleCards();
    renderWithCards(<OwnCards />);
    const card = await screen.findByRole('button', { name: /^Mossfang/ });
    const addButton = screen.getByRole('button', { name: 'Add a card' });

    expect(addButton.compareDocumentPosition(card)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('offers no built-in cards', async () => {
    renderWithCards(<OwnCards />);
    expect(screen.getByText('Loading…')).toBeVisible();

    expect(await screen.findByText(/You have no cards yet/)).toBeVisible();
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('edits a card', async () => {
    await cardRepository.save(photoCard);
    renderWithCards(<OwnCards />);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Edit card: Snapshot' }),
    );
    const name = screen.getByRole('textbox', { name: 'Card name' });
    await userEvent.clear(name);
    await userEvent.type(name, 'Portrait');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByRole('button', { name: 'Portrait Pokémon · 7' }),
    ).toBeVisible();
  });

  it('shows a long collection in parts', async () => {
    await saveNumberedCards(130);
    renderWithCards(<OwnCards />);
    const moreButton = await screen.findByRole('button', { name: 'Show more' });
    expect(screen.getAllByRole('listitem')).toHaveLength(60);

    await userEvent.click(moreButton);
    expect(screen.getAllByRole('listitem')).toHaveLength(120);
    expect(screen.getByRole('button', { name: 'Card 61 Test set · 61' })).toHaveFocus();

    await userEvent.click(moreButton);
    expect(screen.getAllByRole('listitem')).toHaveLength(130);
    expect(screen.getByRole('button', { name: 'Card 121 Test set · 121' })).toHaveFocus();
    expect(moreButton).not.toBeInTheDocument();
  });

  it('searches the whole collection and returns to the first part', async () => {
    await saveNumberedCards(130);
    renderWithCards(<OwnCards />);
    await userEvent.click(await screen.findByRole('button', { name: 'Show more' }));
    const searchbox = screen.getByRole('searchbox');

    await userEvent.type(searchbox, '130');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Card 130 Test set · 130' })).toBeVisible();

    await userEvent.clear(searchbox);
    expect(screen.getAllByRole('listitem')).toHaveLength(60);
    expect(searchbox).toHaveFocus();
  });

  it('shows more cards in the compact sheet in Spanish', async () => {
    await saveNumberedCards(61);
    renderWithCards(
      <LocaleProvider initialLocale="es">
        <OwnCards isCompact />
      </LocaleProvider>,
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Mostrar más' }));

    expect(screen.getAllByRole('listitem')).toHaveLength(61);
  });

  it('reports damaged card storage', async () => {
    localStorage.setItem('cloud:bindercraft:cards', '{}');
    renderWithCards(<OwnCards />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
