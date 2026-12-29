import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations, mockScreenWidth } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { PageBar } from './PageBar';

const getStore = () => useWorkspaceStore.getState();
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  mockScreenWidth(390);
  getStore().close();
  getStore().open(buildBinder());
});
afterEach(() => vi.restoreAllMocks());

describe('PageBar', () => {
  it('counts pages, and spreads in 3D', async () => {
    const { container } = renderWithCards(<PageBar />);
    expect(await getAxeViolations(container)).toEqual([]);
    await click('Next');
    expect(screen.getByRole('button', { name: 'Page 2 of 4' })).toBeVisible();

    act(() => getStore().setView('spatial'));
    expect(screen.getByRole('button', { name: 'Spread 2 of 3' })).toBeVisible();
  });

  it('shows one panel at a time', async () => {
    renderWithCards(<PageBar />);
    await click('Page options');
    expect(screen.getByRole('dialog', { name: 'Page options' })).toBeVisible();

    await click('Page 1 of 4');
    expect(screen.queryByRole('dialog', { name: 'Page options' })).toBeNull();
    expect(screen.getByRole('dialog', { name: 'All pages' })).toBeVisible();

    await click('Cards');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(getStore().isPickerOpen).toBe(true);

    await click('Page options');
    expect(getStore().isPickerOpen).toBe(false);
    await click('Close');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('leaves a panel closed after a pocket opened the cards', async () => {
    renderWithCards(<PageBar />);
    await click('Page options');
    act(() =>
      getStore().activatePocket({
        faceId: 'leaf-0-front',
        position: { row: 0, column: 0 },
      }),
    );
    expect(screen.queryByRole('dialog')).toBeNull();

    act(() => getStore().closePicker());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('adds no cards when read-only', () => {
    getStore().open(buildBinder(), { isReadOnly: true });
    renderWithCards(<PageBar />);

    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Cards' })).toBeNull();
  });
});
