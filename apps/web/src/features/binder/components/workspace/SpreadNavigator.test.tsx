import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { mockScreenWidth } from '@bindercraft/shared/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { SpreadNavigator } from './SpreadNavigator';

const getStore = () => useWorkspaceStore.getState();

beforeEach(() => getStore().close());
afterEach(() => vi.restoreAllMocks());

describe('SpreadNavigator', () => {
  it('announces the visible spread', () => {
    getStore().open(buildBinder([{}]));
    renderFeature(<SpreadNavigator />);
    expect(screen.getByText('Spread 1 of 2')).toBeVisible();

    act(() => getStore().goToSpread(1));
    expect(screen.getByText('Spread 2 of 2')).toBeVisible();
  });

  it('offers no changes when read-only', () => {
    mockScreenWidth(900);
    getStore().open(buildBinder(), { isReadOnly: true });
    renderFeature(<SpreadNavigator />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('opens the cards only when they are not beside the binder', async () => {
    getStore().open(buildBinder());
    const { unmount } = renderFeature(<SpreadNavigator />);
    expect(screen.queryByRole('button', { name: 'Cards' })).toBeNull();
    unmount();

    mockScreenWidth(900);
    renderFeature(<SpreadNavigator />);
    await userEvent.click(screen.getByRole('button', { name: 'Cards' }));
    expect(getStore().isPickerOpen).toBe(true);
  });
});
