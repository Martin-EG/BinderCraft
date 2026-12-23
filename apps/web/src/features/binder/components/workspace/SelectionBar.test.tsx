import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { SelectionBar } from './SelectionBar';

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open(buildBinder([{ front: [[0, 0, 'sample-1']] }]));
});

describe('SelectionBar', () => {
  it('announces a picked card and cancels it', async () => {
    renderFeature(<SelectionBar />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    act(() => useWorkspaceStore.getState().select({ kind: 'card', cardId: 'sample-2' }));
    expect(await screen.findByText('Tidewhisk selected. Choose a pocket.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Remove card' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('shows the details of a placed card and keeps it selected', async () => {
    renderFeature(<SelectionBar />);
    act(() =>
      useWorkspaceStore.getState().activatePocket({
        faceId: 'leaf-0-front',
        position: { row: 0, column: 0 },
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Card details' }));
    expect(screen.getByRole('dialog', { name: 'Mossfang' })).toBeVisible();
    expect(screen.getByText('Leaf 1 · front, pocket 1')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove card' })).toBeVisible();
  });

  it('removes a placed card', async () => {
    renderFeature(<SelectionBar />);
    act(() =>
      useWorkspaceStore.getState().activatePocket({
        faceId: 'leaf-0-front',
        position: { row: 0, column: 0 },
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Remove card' }));

    expect(
      useWorkspaceStore.getState().session?.history.present.leaves[0]?.front.placements,
    ).toEqual([]);
  });
});
