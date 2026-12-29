import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { shareRepository } from '../data/shareRepository';
import { testShared, testToken } from '../testing/sharedFixture';
import { ShareDialog } from './ShareDialog';

const click = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }));

beforeEach(() => useWorkspaceStore.getState().open(testShared.binder));
afterEach(() => vi.restoreAllMocks());

describe('ShareDialog', () => {
  it('says what is visible before a link exists, then shows the link', async () => {
    vi.spyOn(shareRepository, 'getStatus').mockResolvedValue('none');
    vi.spyOn(shareRepository, 'createToken').mockResolvedValue(testToken);
    vi.spyOn(shareRepository, 'setActive').mockResolvedValue();
    const onClose = vi.fn();
    renderWithCards(<ShareDialog binderId="binder" onClose={onClose} />);
    expect(screen.getByText('Visitors can see:')).toBeVisible();
    expect(screen.queryByRole('textbox')).toBeNull();

    await click('Create link');
    expect(await screen.findByRole('textbox', { name: 'Link' })).toHaveValue(
      `${window.location.origin}/share#${testToken}`,
    );

    await click('Turn off link');
    expect(await screen.findByText(/Nobody can open it/)).toBeVisible();
    expect(screen.queryByRole('textbox')).toBeNull();

    await click('Close');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('reports a failed change', async () => {
    vi.spyOn(shareRepository, 'getStatus').mockResolvedValue('on');
    vi.spyOn(shareRepository, 'setActive').mockRejectedValue(new Error('Offline'));
    renderWithCards(<ShareDialog binderId="binder" onClose={vi.fn()} />);
    await click('Turn off link');

    expect(await screen.findByRole('alert')).toHaveTextContent('was not saved');
    expect(screen.getByText('The link is on.')).toBeVisible();
  });

  it('offers no controls when the status is unknown', async () => {
    vi.spyOn(shareRepository, 'getStatus').mockRejectedValue(new Error('Offline'));
    renderWithCards(<ShareDialog binderId="binder" onClose={vi.fn()} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});
