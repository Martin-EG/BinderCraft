import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';

import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { shareRepository } from '../data/shareRepository';
import { testShared } from '../testing/sharedFixture';
import { ShareButton } from './ShareButton';

afterEach(() => vi.restoreAllMocks());

it('opens and closes the share dialog', async () => {
  vi.spyOn(shareRepository, 'getStatus').mockResolvedValue('none');
  useWorkspaceStore.getState().open(testShared.binder);
  renderWithCards(<ShareButton binderId="binder" />);
  await userEvent.click(screen.getByRole('button', { name: 'Share' }));
  expect(screen.getByRole('dialog', { name: 'Share binder' })).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBeNull();
});
