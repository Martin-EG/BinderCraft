import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations, mockScreenWidth } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { PageSwiper } from './PageSwiper';

beforeEach(() => {
  mockScreenWidth(390);
  useWorkspaceStore.getState().close();
  useWorkspaceStore.getState().open(buildBinder());
});
afterEach(() => vi.restoreAllMocks());

describe('PageSwiper', () => {
  it('exposes only the current page and prepares its neighbors', async () => {
    useWorkspaceStore.getState().goToPage(1);
    const { container } = renderWithCards(<PageSwiper />);

    expect(screen.getByRole('group')).toHaveAccessibleName('Leaf 1 · back');
    expect(screen.getAllByRole('group', { hidden: true })).toHaveLength(3);
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('turns the page with a swipe', () => {
    renderWithCards(<PageSwiper />);
    const point = { button: 0, clientY: 0, isPrimary: true };
    fireEvent.pointerDown(screen.getByRole('group'), { ...point, clientX: 300 });
    fireEvent.pointerMove(window, { ...point, clientX: 100 });
    fireEvent.pointerUp(window, { ...point, clientX: 100 });

    expect(screen.getByRole('group')).toHaveAccessibleName('Leaf 1 · back');
  });
});
