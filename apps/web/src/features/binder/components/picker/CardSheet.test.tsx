import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations, mockScreenWidth } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { saveSampleCards } from '@features/cards/testing/saveSampleCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { CardSheet } from './CardSheet';

const getStore = () => useWorkspaceStore.getState();

beforeEach(async () => {
  localStorage.clear();
  mockScreenWidth(390);
  await saveSampleCards();
  getStore().close();
  getStore().open(buildBinder());
});
afterEach(() => vi.restoreAllMocks());

describe('CardSheet', () => {
  it('fills pockets one after another without closing', async () => {
    const { container } = renderWithCards(<CardSheet />);
    expect(screen.queryByRole('dialog')).toBeNull();
    act(() => getStore().openPicker(null));
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Pocket 1: choose a card');

    await userEvent.click(await screen.findByRole('button', { name: /^Mossfang/ }));
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Pocket 2: choose a card');
    await userEvent.click(screen.getByRole('button', { name: /^Mossfang/ }));

    expect(getStore().session?.history.present.leaves[0]?.front.placements).toHaveLength(
      2,
    );
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('keeps the search after closing', async () => {
    renderWithCards(<CardSheet />);
    act(() => getStore().openPicker(null));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search cards' }), 'tide');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    act(() => getStore().openPicker(null));
    expect(screen.getByRole('searchbox')).toHaveValue('tide');
  });
});
