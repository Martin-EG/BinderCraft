import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { buildBinder, testTemplate } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { SpreadNavigator } from './SpreadNavigator';

describe('SpreadNavigator', () => {
  it('stops at both covers', async () => {
    useWorkspaceStore.getState().open(buildBinder([{}]));
    renderFeature(<SpreadNavigator />);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Spread 2 of 2')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByText('Spread 1 of 2')).toBeVisible();
  });

  it('only turns pages when read-only', () => {
    useWorkspaceStore.getState().open(buildBinder(), { isReadOnly: true });
    renderFeature(<SpreadNavigator />);

    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Add leaf' })).toBeNull();
  });

  it('adds leaves up to capacity', async () => {
    const leaves = Array.from({ length: testTemplate.maxLeaves - 1 }, () => ({}));
    useWorkspaceStore.getState().open(buildBinder(leaves));
    renderFeature(<SpreadNavigator />);
    await userEvent.click(screen.getByRole('button', { name: 'Add leaf' }));

    expect(screen.getByRole('button', { name: 'Add leaf' })).toBeDisabled();
    expect(screen.getByText('This layout is at full capacity.')).toBeVisible();
  });
});
