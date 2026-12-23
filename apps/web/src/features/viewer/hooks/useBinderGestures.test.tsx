import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { renderFeature } from '@features/common/testing/renderFeature';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import type { BinderMotion, PageHit } from '../types/viewer';
import { useBinderGestures } from './useBinderGestures';

vi.mock('@react-three/fiber', () => ({ invalidate: vi.fn() }));

const pickPage = vi.fn<() => PageHit | null>();
const isZoomed = vi.fn(() => false);
const setRotation = vi.fn();
const controls = {
  current: {
    isZoomed,
    pan: vi.fn(),
    pickPage,
    resetView: vi.fn(),
    setDragging: vi.fn(),
    setRotation,
    zoom: vi.fn(),
  },
};
const motion = {
  current: { closure: 0, dragPosition: null, position: 0 } as BinderMotion,
};
const position = { row: 0, column: 0 };
const hit: PageHit = {
  faceId: 'leaf-0-front',
  position,
  side: 'front',
};

const Surface = ({ isOpen = true }: { readonly isOpen?: boolean }) => {
  const { dropTarget, handlers } = useBinderGestures(controls, motion, isOpen);
  return (
    <div data-testid="surface" {...handlers}>
      {dropTarget?.faceId}
    </div>
  );
};

const getSurface = () => {
  const surface = screen.getByTestId('surface');
  Object.defineProperty(surface, 'clientWidth', { configurable: true, value: 400 });
  return surface;
};
const at = (clientX: number, overrides = {}) => ({
  button: 0,
  clientX,
  clientY: 100,
  isPrimary: true,
  ...overrides,
});
const getState = () => useWorkspaceStore.getState();

beforeEach(() => {
  vi.clearAllMocks();
  motion.current.dragPosition = null;
  pickPage.mockReturnValue(hit);
  getState().open(buildBinder([{ front: [[0, 0, 'sample-1']] }, {}]));
});

describe('useBinderGestures', () => {
  it('selects a card with a tap', () => {
    renderFeature(<Surface />);
    fireEvent.pointerDown(getSurface(), at(300));
    expect(setRotation).toHaveBeenLastCalledWith(false);
    fireEvent.pointerUp(window, at(302));

    expect(getState().selection).toMatchObject({ kind: 'pocket' });
    expect(setRotation).toHaveBeenLastCalledWith(true);
  });

  it('turns a page with a drag without selecting', () => {
    renderFeature(<Surface />);
    fireEvent.pointerDown(getSurface(), at(300));
    fireEvent.pointerMove(window, at(210));
    expect(motion.current.dragPosition).toBeCloseTo(0.5, 6);
    fireEvent.pointerUp(window, at(210));

    expect(motion.current.dragPosition).toBeNull();
    expect(getState()).toMatchObject({ selection: null, spreadIndex: 1 });
  });

  it('moves the selected card instead of the page', () => {
    getState().select({ kind: 'pocket', address: { faceId: hit.faceId, position } });
    renderFeature(<Surface />);
    fireEvent.pointerDown(getSurface(), at(300));
    pickPage.mockReturnValue({ ...hit, position: { row: 1, column: 1 } });
    fireEvent.pointerMove(window, at(100));
    expect(getSurface()).toHaveTextContent('leaf-0-front');
    expect(motion.current.dragPosition).toBeNull();
    fireEvent.pointerUp(window, at(100));

    expect(getState().spreadIndex).toBe(0);
    expect(getState().session?.history.present.leaves[0]?.front.placements).toEqual([
      expect.objectContaining({ position: { row: 1, column: 1 } }),
    ]);
  });

  it('keeps the card when a second finger interrupts its move', () => {
    getState().select({ kind: 'pocket', address: { faceId: hit.faceId, position } });
    renderFeature(<Surface />);
    fireEvent.pointerDown(getSurface(), at(300));
    fireEvent.pointerMove(window, at(100));
    fireEvent.pointerDown(getSurface(), at(0, { isPrimary: false }));
    fireEvent.pointerUp(window, at(100));

    expect(getState().session?.history.past).toEqual([]);
  });

  it('leaves drags to the camera while zoomed in but keeps taps', () => {
    isZoomed.mockReturnValueOnce(true).mockReturnValueOnce(true);
    renderFeature(<Surface />);
    fireEvent.pointerDown(getSurface(), at(300));
    expect(setRotation).not.toHaveBeenCalled();
    fireEvent.pointerMove(window, at(100));
    expect(motion.current.dragPosition).toBeNull();
    fireEvent.pointerUp(window, at(100));
    expect(getState()).toMatchObject({ selection: null, spreadIndex: 0 });

    fireEvent.pointerDown(getSurface(), at(300));
    fireEvent.pointerUp(window, at(300));
    expect(getState().selection).toMatchObject({ kind: 'pocket' });
  });

  it.each([
    [
      'a second finger',
      () => fireEvent.pointerDown(getSurface(), at(0, { isPrimary: false })),
    ],
    ['an interruption', () => fireEvent.pointerCancel(window, at(210))],
  ])('cancels a turn after %s', (_, interrupt) => {
    renderFeature(<Surface />);
    fireEvent.pointerDown(getSurface(), at(300));
    fireEvent.pointerMove(window, at(210));
    interrupt();
    fireEvent.pointerUp(window, at(100));

    expect(motion.current.dragPosition).toBeNull();
    expect(getState().spreadIndex).toBe(0);
  });

  it('leaves the background and closed binder to the camera', () => {
    pickPage.mockReturnValue(null);
    const { unmount } = renderFeature(<Surface />);
    fireEvent.pointerDown(getSurface(), at(300));
    unmount();

    pickPage.mockReturnValue(hit);
    renderFeature(<Surface isOpen={false} />);
    fireEvent.pointerDown(getSurface(), at(300));

    expect(setRotation).not.toHaveBeenCalled();
  });

  it('previews and places a dropped card', () => {
    const target = { row: 1, column: 1 };
    pickPage.mockReturnValue({ ...hit, position: target });
    getState().select({ kind: 'card', cardId: 'sample-2' });
    renderFeature(<Surface />);
    fireEvent.dragOver(getSurface(), at(300));
    expect(getSurface()).toHaveTextContent('leaf-0-front');
    fireEvent.dragLeave(getSurface());
    expect(getSurface()).toBeEmptyDOMElement();

    fireEvent.drop(getSurface(), at(300));
    expect(
      getState().session?.history.present.leaves[0]?.front.placements,
    ).toContainEqual(expect.objectContaining({ cardId: 'sample-2', position: target }));
  });

  it('ignores a drop outside every pocket', () => {
    pickPage.mockReturnValue({ ...hit, position: null });
    getState().select({ kind: 'card', cardId: 'sample-2' });
    renderFeature(<Surface />);
    fireEvent.drop(getSurface(), at(300));

    expect(getState().session?.history.past).toEqual([]);
  });
});
