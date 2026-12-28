import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { cardRepository } from '@features/cards/data/cardRepository';
import { photoCard } from '@features/cards/testing/photoCard';
import { saveSampleCards } from '@features/cards/testing/saveSampleCards';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { OwnCards } from './OwnCards';

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open(buildBinder());
});

describe('OwnCards', () => {
  it('filters and toggles a card', async () => {
    await saveSampleCards();
    const { container } = renderFeature(<OwnCards />);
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
    renderFeature(<OwnCards />);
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
    renderFeature(<OwnCards />);
    const card = await screen.findByRole('button', { name: /^Mossfang/ });
    const addButton = screen.getByRole('button', { name: 'Add a card' });

    expect(addButton.compareDocumentPosition(card)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('offers no built-in cards', async () => {
    renderFeature(<OwnCards />);
    expect(screen.getByText('Loading…')).toBeVisible();

    expect(await screen.findByText(/You have no cards yet/)).toBeVisible();
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('edits a card', async () => {
    await cardRepository.save(photoCard);
    renderFeature(<OwnCards />);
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

  it('reports damaged card storage', async () => {
    localStorage.setItem('cloud:bindercraft:cards', '{}');
    renderFeature(<OwnCards />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
