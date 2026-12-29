import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { saveSampleCards } from '@features/cards/testing/saveSampleCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { CardPicker } from './CardPicker';

it('switches between own cards and the catalog', async () => {
  localStorage.clear();
  await saveSampleCards();
  useWorkspaceStore.getState().open(buildBinder());
  renderWithCards(<CardPicker />);
  expect(await screen.findByRole('button', { name: /^Mossfang/ })).toBeVisible();

  await userEvent.click(screen.getByRole('radio', { name: 'Pokémon catalog' }));
  expect(screen.getByRole('searchbox', { name: 'Search the catalog' })).toBeVisible();
  expect(screen.queryByRole('button', { name: /^Mossfang/ })).not.toBeInTheDocument();
});
