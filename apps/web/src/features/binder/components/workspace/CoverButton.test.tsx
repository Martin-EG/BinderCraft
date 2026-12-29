import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { CoverButton } from './CoverButton';

it('changes the cover of the open binder', async () => {
  useWorkspaceStore.getState().open(buildBinder());
  renderWithCards(<CoverButton />);
  await userEvent.click(screen.getByRole('button', { name: 'Cover' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Ivory' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(useWorkspaceStore.getState().session?.history.present.coverColor).toBe('ivory');
});
