import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { PlacementConflictDialog } from './PlacementConflictDialog';

const createAddress = (column: number) => ({
  faceId: 'leaf-0-front',
  position: { row: 0, column },
});
const getCardIds = () =>
  useWorkspaceStore
    .getState()
    .session?.history.present.leaves[0]?.front.placements.toSorted(
      (first, second) => first.position.column - second.position.column,
    )
    .map(({ cardId }) => cardId);

beforeEach(() => {
  localStorage.clear();
  const { activatePocket, open } = useWorkspaceStore.getState();
  open(
    buildBinder([
      {
        front: [
          [0, 0, 'sample-1'],
          [0, 1, 'sample-2'],
        ],
      },
    ]),
  );
  activatePocket(createAddress(0));
  activatePocket(createAddress(1));
});

describe('PlacementConflictDialog', () => {
  it('names both cards and swaps them', async () => {
    renderWithCards(<PlacementConflictDialog />);
    expect(
      await screen.findByText('Mossfang and Tidewhisk will trade pockets.'),
    ).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Swap' }));

    expect(getCardIds()).toEqual(['sample-2', 'sample-1']);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('counts the cards when a group moves', async () => {
    const { activatePocket, open, select } = useWorkspaceStore.getState();
    open(buildBinder([{ front: [[0, 0, 'sample-1']], back: [[0, 0, 'sample-2']] }]));
    select({ kind: 'group', faceId: 'leaf-0-back', positions: [{ row: 0, column: 0 }] });
    activatePocket(createAddress(0));
    renderWithCards(<PlacementConflictDialog />);

    expect(screen.getByText(/You are moving 1 card/)).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Swap' }));
    expect(getCardIds()).toEqual(['sample-2']);
  });

  it('keeps both cards when canceled', async () => {
    renderWithCards(<PlacementConflictDialog />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(getCardIds()).toEqual(['sample-1', 'sample-2']);
  });
});
