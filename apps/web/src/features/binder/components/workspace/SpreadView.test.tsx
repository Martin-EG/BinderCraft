import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';

import { useWorkspaceStore } from '../../data/workspaceStore';
import { renderFeature } from '../../testing/renderFeature';
import { SpreadView } from './SpreadView';

beforeEach(() => useWorkspaceStore.getState().open(buildBinder()));

describe('SpreadView', () => {
  it('shows neighboring faces from separate leaves', async () => {
    renderFeature(<SpreadView />);
    expect(screen.getByText('Inside cover')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Leaf 1 · front' })).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByRole('group', { name: 'Leaf 1 · back' })).toBeVisible();
    expect(screen.getByRole('group', { name: 'Leaf 2 · front' })).toBeVisible();
  });
});
