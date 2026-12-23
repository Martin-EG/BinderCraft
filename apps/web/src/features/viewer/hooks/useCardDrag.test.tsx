import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { PocketAddress } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { useCardDrag } from './useCardDrag';

const faceId = 'leaf-0-front';
const source: PocketAddress = { faceId, position: { row: 0, column: 0 } };
const empty: PocketAddress = { faceId, position: { row: 1, column: 1 } };
const taken: PocketAddress = { faceId, position: { row: 0, column: 1 } };
const findPocket = vi.fn<() => PocketAddress | null>();
const onTarget = vi.fn();
const setDragging = vi.fn();
const controls = {
  current: {
    isZoomed: vi.fn(),
    pan: vi.fn(),
    pickPage: vi.fn(),
    resetView: vi.fn(),
    setDragging,
    setRotation: vi.fn(),
    zoom: vi.fn(),
  },
};

const Surface = () => {
  const { cancelCardDrag, isDraggingCard, startCardDrag } = useCardDrag({
    controls,
    findPocket,
    onTarget,
  });
  return (
    <div data-testid="surface" onPointerDown={(event) => startCardDrag(event, source)}>
      {isDraggingCard ? 'dragging' : 'idle'}
      <button onClick={cancelCardDrag} type="button">
        Stop
      </button>
    </div>
  );
};

const at = (clientX: number, isPrimary = true) => ({ clientX, clientY: 0, isPrimary });
const getState = () => useWorkspaceStore.getState();
const getPlacements = () =>
  getState().session?.history.present.leaves[0]?.front.placements.map(
    ({ cardId, position }) => [cardId, position],
  );
const startDrag = (target: PocketAddress | null) => {
  findPocket.mockReturnValue(target);
  fireEvent.pointerDown(screen.getByTestId('surface'), at(0));
  fireEvent.pointerMove(window, at(50));
};

beforeEach(() => {
  vi.clearAllMocks();
  getState().open(
    buildBinder([
      {
        front: [
          [0, 0, 'sample-1'],
          [0, 1, 'sample-2'],
        ],
      },
    ]),
  );
  getState().select({ kind: 'pocket', address: source });
});

describe('useCardDrag', () => {
  it('previews the target and moves the card on release', () => {
    renderFeature(<Surface />);
    startDrag(empty);
    expect(screen.getByText('dragging')).toBeVisible();
    expect(onTarget).toHaveBeenLastCalledWith(empty);
    expect(setDragging).toHaveBeenLastCalledWith(false);

    fireEvent.pointerUp(window, at(50));
    expect(getPlacements()).toContainEqual(['sample-1', empty.position]);
    expect(screen.getByText('idle')).toBeVisible();
    expect(onTarget).toHaveBeenLastCalledWith(null);
    expect(setDragging).toHaveBeenLastCalledWith(true);
  });

  it('asks before swapping with an occupied pocket', () => {
    renderFeature(<Surface />);
    startDrag(taken);
    fireEvent.pointerUp(window, at(50));

    expect(getState().conflict).toMatchObject({ kind: 'swap' });
    expect(getState().session?.history.past).toEqual([]);
  });

  it.each([
    ['its own pocket', source],
    ['no pocket', null],
  ])('keeps the card selected when released over %s', (_, target) => {
    renderFeature(<Surface />);
    startDrag(target);
    fireEvent.pointerUp(window, at(50));

    expect(getState().session?.history.past).toEqual([]);
    expect(getState().selection).toEqual({ kind: 'pocket', address: source });
  });

  it.each([
    ['Escape', () => fireEvent.keyDown(window, { key: 'Escape' })],
    ['an interruption', () => fireEvent.pointerCancel(window)],
    ['a request', () => fireEvent.click(screen.getByRole('button'))],
  ])('is cancelled by %s', (_, cancel) => {
    renderFeature(<Surface />);
    startDrag(empty);
    cancel();
    fireEvent.pointerUp(window, at(50));

    expect(screen.getByText(/idle/)).toBeVisible();
    expect(getState().session?.history.past).toEqual([]);
  });

  it('ignores other fingers and keys', () => {
    renderFeature(<Surface />);
    startDrag(empty);
    onTarget.mockClear();
    fireEvent.pointerMove(window, at(90, false));
    fireEvent.pointerUp(window, at(90, false));
    fireEvent.keyDown(window, { key: 'a' });

    expect(onTarget).not.toHaveBeenCalled();
    expect(screen.getByText('dragging')).toBeVisible();
  });

  it('clears the selection with a tap', () => {
    renderFeature(<Surface />);
    fireEvent.pointerDown(screen.getByTestId('surface'), at(0));
    fireEvent.pointerMove(window, at(3));
    expect(screen.getByText('idle')).toBeVisible();
    fireEvent.pointerUp(window, at(3));

    expect(getState().selection).toBeNull();
  });

  it('does nothing when asked to cancel while idle', () => {
    renderFeature(<Surface />);
    fireEvent.click(screen.getByRole('button'));

    expect(setDragging).not.toHaveBeenCalled();
  });
});
