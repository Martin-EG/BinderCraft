import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { WorkspaceHeader } from './WorkspaceHeader';

beforeEach(() => useWorkspaceStore.getState().open(buildBinder()));

describe('WorkspaceHeader', () => {
  it('names the binder and enables history only when available', async () => {
    useWorkspaceStore
      .getState()
      .execute({ type: 'moveLeaf', leafId: 'leaf-0', toIndex: 1 });
    renderFeature(<WorkspaceHeader onReload={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Test binder' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));

    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Redo' })).toBeEnabled();
  });

  it('shows the actions of the page', () => {
    renderFeature(
      <WorkspaceHeader
        actions={<button type="button">Extra</button>}
        onReload={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Extra' })).toBeVisible();
  });
});
