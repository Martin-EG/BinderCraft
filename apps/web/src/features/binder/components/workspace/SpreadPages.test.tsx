import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { mockScreenWidth } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { SpreadPages } from './SpreadPages';

vi.mock('@features/viewer/components/LazyBinderViewer', () => ({
  LazyBinderViewer: () => <p>3D scene</p>,
}));

const getStore = () => useWorkspaceStore.getState();
const getPageNames = () =>
  screen.getAllByRole('group').map((page) => page.getAttribute('aria-label'));

beforeEach(() => {
  getStore().close();
  getStore().open(buildBinder());
});
afterEach(() => vi.restoreAllMocks());

describe('SpreadPages', () => {
  it('shows one representation at a time', () => {
    renderWithCards(<SpreadPages />);
    expect(screen.getByRole('group', { name: 'Leaf 1 · front' })).toBeVisible();

    act(() => getStore().setView('spatial'));
    expect(screen.getByText('3D scene')).toBeVisible();
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('shows two pages on a wide screen and one on a phone', () => {
    getStore().goToSpread(1);
    const { unmount } = renderWithCards(<SpreadPages />);
    expect(getPageNames()).toEqual(['Leaf 1 · back', 'Leaf 2 · front']);
    unmount();

    mockScreenWidth(390);
    renderWithCards(<SpreadPages />);
    expect(getPageNames()).toEqual(['Leaf 1 · back']);
  });
});
