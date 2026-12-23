import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { SaveStatusIndicator } from './SaveStatusIndicator';

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open({ ...buildBinder(), revision: 0 });
});

describe('SaveStatusIndicator', () => {
  it('stays quiet when saved', () => {
    renderFeature(<SaveStatusIndicator onReload={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('retries a failed save', async () => {
    useWorkspaceStore.setState({ saveStatus: 'error' });
    renderFeature(<SaveStatusIndicator onReload={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Saved')).toBeVisible();
  });

  it('offers the latest version after a conflict', async () => {
    const onReload = vi.fn();
    useWorkspaceStore.setState({ saveStatus: 'conflict' });
    renderFeature(<SaveStatusIndicator onReload={onReload} />);
    await userEvent.click(screen.getByRole('button', { name: 'Load latest version' }));

    expect(onReload).toHaveBeenCalledOnce();
  });
});
