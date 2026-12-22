import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { useWorkspaceStore } from '../../data/workspaceStore';
import { renderFeature } from '../../testing/renderFeature';
import { SaveStatusIndicator } from './SaveStatusIndicator';

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open({ ...buildBinder(), revision: 0 });
});

describe('SaveStatusIndicator', () => {
  it('stays quiet when saved', () => {
    renderFeature(<SaveStatusIndicator onReload={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent('Saved in this browser');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('retries a failed save', async () => {
    useWorkspaceStore.setState({ saveStatus: 'error' });
    renderFeature(<SaveStatusIndicator onReload={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Saved in this browser')).toBeVisible();
  });

  it('offers the latest version after a conflict', async () => {
    const onReload = vi.fn();
    useWorkspaceStore.setState({ saveStatus: 'conflict' });
    renderFeature(<SaveStatusIndicator onReload={onReload} />);
    await userEvent.click(screen.getByRole('button', { name: 'Load latest version' }));

    expect(onReload).toHaveBeenCalledOnce();
  });
});
