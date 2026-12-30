import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations, mockScreenWidth } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { saveSampleCards } from '@features/cards/testing/saveSampleCards';

import { binderRepository } from '../../data/binderRepository';
import { BinderWorkspace } from './BinderWorkspace';

const click = (name: string | RegExp) =>
  userEvent.click(screen.getByRole('button', { name }));

beforeEach(async () => {
  localStorage.clear();
  await saveSampleCards();
  await binderRepository.save({ ...buildBinder(), revision: 0 });
});

afterEach(() => vi.restoreAllMocks());

describe('BinderWorkspace', () => {
  it('places, moves, removes and restores a card', async () => {
    const { container } = renderWithCards(<BinderWorkspace binderId="binder" />);
    await userEvent.click(await screen.findByRole('button', { name: /^Mossfang/ }));
    await click('Pocket 1, empty');
    expect(screen.getByRole('button', { name: 'Pocket 1, Mossfang' })).toBeVisible();
    expect(await getAxeViolations(container)).toEqual([]);

    await click('Pocket 1, Mossfang');
    await click('Pocket 4, empty');
    expect(screen.getByRole('button', { name: 'Pocket 4, Mossfang' })).toBeVisible();

    await click('Pocket 4, Mossfang');
    await click('Remove card');
    expect(screen.getByRole('button', { name: 'Pocket 4, empty' })).toBeVisible();

    await click('Undo');
    await waitFor(async () => {
      const saved = await binderRepository.get('binder');
      expect(saved?.leaves[0]?.front.placements).toMatchObject([
        { cardId: 'sample-1', position: { row: 1, column: 1 } },
      ]);
    });
  });

  it('places cards from the sheet on a phone', async () => {
    mockScreenWidth(390);
    renderWithCards(<BinderWorkspace binderId="binder" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Pocket 3, empty' }));
    await userEvent.click(await screen.findByRole('button', { name: /^Mossfang/ }));
    await click(/^Tidewhisk/);

    expect(screen.getByRole('button', { name: 'Pocket 3, Mossfang' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Pocket 4, Tidewhisk' })).toBeVisible();
  });

  it('confirms before replacing a card', async () => {
    renderWithCards(<BinderWorkspace binderId="binder" />);
    await userEvent.click(await screen.findByRole('button', { name: /^Mossfang/ }));
    await click('Pocket 1, empty');
    await click(/^Tidewhisk/);
    await click('Pocket 1, Mossfang');

    expect(screen.getByRole('dialog', { name: 'Replace this card?' })).toBeVisible();
    await click('Replace');

    expect(screen.getByRole('button', { name: 'Pocket 1, Tidewhisk' })).toBeVisible();
  });

  it.each([
    ['missing', 'Binder not found'],
    ['broken', 'This binder could not be opened'],
  ])('explains a %s binder', async (binderId, title) => {
    localStorage.setItem('cloud:bindercraft:binder:broken', '{');
    renderWithCards(<BinderWorkspace binderId={binderId} />);

    expect(await screen.findByRole('heading', { name: title })).toBeVisible();
    expect(screen.getByRole('link', { name: 'My binders' })).toHaveAttribute(
      'href',
      '/binders',
    );
  });
});
