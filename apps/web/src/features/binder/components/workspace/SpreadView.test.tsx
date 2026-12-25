import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { mockScreenWidth } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { SpreadView } from './SpreadView';

beforeEach(() => {
  useWorkspaceStore.getState().close();
  useWorkspaceStore.getState().open(buildBinder());
});
afterEach(() => vi.restoreAllMocks());

describe('SpreadView', () => {
  it('shows neighboring faces from separate leaves', async () => {
    renderFeature(<SpreadView />);
    expect(screen.getByText('Inside cover')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Leaf 1 · front' })).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: /^Go to spread 2/ }));

    expect(screen.getByRole('group', { name: 'Leaf 1 · back' })).toBeVisible();
    expect(screen.getByRole('group', { name: 'Leaf 2 · front' })).toBeVisible();
  });

  it('hides page tools when read-only', () => {
    useWorkspaceStore.getState().open(buildBinder(), { isReadOnly: true });
    renderFeature(<SpreadView />);

    expect(screen.getByRole('group', { name: 'Leaf 1 · front' })).toBeVisible();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button', { name: /leaf/i })).toBeNull();
  });

  it('keeps the page and its tools apart on a phone', async () => {
    mockScreenWidth(390);
    renderFeature(<SpreadView />);
    expect(screen.queryByText('Inside cover')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Design art' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('group')).toHaveAccessibleName('Leaf 1 · back');
    await userEvent.click(screen.getByRole('button', { name: 'Page options' }));
    expect(screen.getByRole('link', { name: 'Design art' })).toBeVisible();
  });

  it('keeps the flat view when 3D is unavailable', async () => {
    renderFeature(<SpreadView />);
    await userEvent.click(screen.getByRole('radio', { name: '3D' }));

    expect(screen.getByRole('alert')).toHaveTextContent('3D view is not available');
    expect(screen.getByRole('group', { name: 'Leaf 1 · front' })).toBeVisible();
  });
});
