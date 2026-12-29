import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { mockScreenWidth } from '@bindercraft/shared/testing';
import { renderWithCards } from '@features/cards/testing/renderWithCards';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { SelectionBar } from './SelectionBar';

beforeEach(() => {
  localStorage.clear();
  useWorkspaceStore.getState().open(buildBinder([{ front: [[0, 0, 'sample-1']] }]));
});

afterEach(() => vi.restoreAllMocks());

describe('SelectionBar', () => {
  it('announces a picked card and cancels it', async () => {
    renderWithCards(<SelectionBar />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    act(() => useWorkspaceStore.getState().select({ kind: 'card', cardId: 'sample-2' }));
    expect(await screen.findByText('Tidewhisk selected. Choose a pocket.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Remove card' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('shows the details of a placed card and keeps it selected', async () => {
    renderWithCards(<SelectionBar />);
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

  it('asks for a card for the chosen pocket beside the card list', async () => {
    mockScreenWidth(1280);
    renderWithCards(<SelectionBar />);
    act(() =>
      useWorkspaceStore.getState().activatePocket({
        faceId: 'leaf-0-front',
        position: { row: 1, column: 0 },
      }),
    );
    expect(screen.getByRole('status')).toHaveTextContent('Pocket 3: choose a card');

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('asks for the card that replaces a placed one', async () => {
    mockScreenWidth(1280);
    renderWithCards(<SelectionBar />);
    act(() =>
      useWorkspaceStore.getState().activatePocket({
        faceId: 'leaf-0-front',
        position: { row: 0, column: 0 },
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Replace card' }));

    expect(screen.getByRole('status')).toHaveTextContent('Pocket 1: choose a card');
    expect(screen.queryByRole('button', { name: 'Remove card' })).toBeNull();
  });

  it('selects more cards of the page and keeps the focus', async () => {
    useWorkspaceStore.getState().open(
      buildBinder([
        {
          front: [
            [0, 0, 'sample-1'],
            [0, 1, 'sample-2'],
          ],
        },
      ]),
    );
    renderWithCards(<SelectionBar />);
    act(() =>
      useWorkspaceStore.getState().activatePocket({
        faceId: 'leaf-0-front',
        position: { row: 0, column: 0 },
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Select more' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      '1 card selected on Leaf 1 · front.',
    );
    expect(screen.queryByRole('button', { name: 'Remove card' })).toBeNull();

    const selectPage = screen.getByRole('button', { name: 'Select page' });
    expect(selectPage).toHaveFocus();
    await userEvent.click(selectPage);
    expect(screen.getByRole('status')).toHaveTextContent('2 cards selected');

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('removes a placed card', async () => {
    renderWithCards(<SelectionBar />);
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
