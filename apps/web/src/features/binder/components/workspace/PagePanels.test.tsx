import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { PagePanels } from './PagePanels';

const onClose = vi.fn();

beforeEach(() => {
  onClose.mockClear();
  useWorkspaceStore.getState().close();
  useWorkspaceStore.getState().open(buildBinder());
});

describe('PagePanels', () => {
  it('closes after choosing a page', async () => {
    renderWithCards(<PagePanels onClose={onClose} panel="pages" />);
    expect(screen.getByRole('dialog', { name: 'All pages' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: /spread 2/ }));

    expect(useWorkspaceStore.getState().spreadIndex).toBe(1);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('groups the page options and closes after adding a leaf', async () => {
    const { container } = renderWithCards(
      <PagePanels onClose={onClose} panel="options" />,
    );
    expect(screen.getByRole('dialog', { name: 'Page options' })).toBeVisible();
    expect(screen.getByRole('radio', { name: '3D' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Design art' })).toBeVisible();
    expect(await getAxeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: 'Add leaf' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes after duplicating a leaf', async () => {
    renderWithCards(<PagePanels onClose={onClose} panel="options" />);
    await userEvent.click(screen.getByRole('button', { name: 'Duplicate: leaf 1' }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('only changes the view when read-only', () => {
    useWorkspaceStore.getState().open(buildBinder(), { isReadOnly: true });
    renderWithCards(<PagePanels onClose={onClose} panel="options" />);

    expect(screen.getByRole('radio', { name: 'Flat' })).toBeChecked();
    expect(screen.queryByRole('button', { name: /leaf/i })).toBeNull();
  });
});
