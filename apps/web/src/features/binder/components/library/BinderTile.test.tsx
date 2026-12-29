import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { getAxeViolations } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { BinderTile } from './BinderTile';

const setup = (isArchived = false) => {
  const handlers = {
    onArchive: vi.fn(),
    onCoverChange: vi.fn(),
    onDelete: vi.fn(),
    onDuplicate: vi.fn(),
    onRename: vi.fn(),
  };
  const view = renderWithCards(
    <BinderTile
      binder={buildBinder([{ front: [[0, 0, 'a']] }])}
      isArchived={isArchived}
      {...handlers}
    />,
  );
  return { ...view, ...handlers };
};

describe('BinderTile', () => {
  it('summarizes and links to the binder', async () => {
    const { container } = setup();

    expect(screen.getByRole('link', { name: 'Open Test binder' })).toHaveAttribute(
      'href',
      '/binders/binder',
    );
    expect(screen.getByText('Compact 4 · 1 leaf · 1 card')).toBeVisible();
    expect(await getAxeViolations(container)).toEqual([]);
  });

  it('renames through a dialog', async () => {
    const { onRename } = setup();
    await userEvent.click(screen.getByRole('button', { name: /Rename/ }));
    await userEvent.type(screen.getByRole('textbox'), ' two');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onRename).toHaveBeenCalledExactlyOnceWith('Test binder two');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('changes the cover through a dialog', async () => {
    const { onCoverChange } = setup();
    await userEvent.click(screen.getByRole('button', { name: /Customize cover/ }));
    await userEvent.click(screen.getByRole('radio', { name: 'Rose' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onCoverChange.mock.lastCall?.[0]).toMatchObject({ coverColor: 'rose' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the binder when deletion is canceled', async () => {
    const { onDelete } = setup();
    await userEvent.click(screen.getByRole('button', { name: /Delete/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each([
    [false, 'Archive: Test binder'],
    [true, 'Restore: Test binder'],
  ])('changes the archive state directly: %s', async (isArchived, name) => {
    const { onArchive } = setup(isArchived);
    await userEvent.click(screen.getByRole('button', { name }));

    expect(onArchive).toHaveBeenCalledOnce();
  });
});
