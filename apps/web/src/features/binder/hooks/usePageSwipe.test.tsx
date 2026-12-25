import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { mockScreenWidth } from '@bindercraft/shared/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { usePageSwipe } from './usePageSwipe';

const onChoose = vi.fn();
const Track = () => (
  <div data-testid="track" {...usePageSwipe()}>
    <button onClick={onChoose} type="button">
      Pocket
    </button>
  </div>
);
const point = (clientX: number, clientY = 0) => ({
  button: 0,
  clientX,
  clientY,
  isPrimary: true,
});
const getSide = () => useWorkspaceStore.getState().side;
const renderTrack = () => {
  render(<Track />);
  return { pocket: screen.getByRole('button'), track: screen.getByTestId('track') };
};

beforeEach(() => {
  onChoose.mockClear();
  mockScreenWidth(390);
  useWorkspaceStore.getState().close();
  useWorkspaceStore.getState().open(buildBinder([{}]));
});
afterEach(() => vi.restoreAllMocks());

describe('usePageSwipe', () => {
  it('follows the finger, turns the page and leaves the pocket alone', () => {
    const { pocket, track } = renderTrack();
    fireEvent.pointerDown(pocket, point(300));
    fireEvent.pointerMove(window, point(200));
    expect(track.style.getPropertyValue('--swipe')).toBe('-100px');

    fireEvent.pointerUp(window, point(200));
    fireEvent.click(pocket);
    expect(getSide()).toBe('left');
    expect(onChoose).not.toHaveBeenCalled();
    expect(track.style.getPropertyValue('--swipe')).toBe('');

    fireEvent.pointerDown(pocket, point(100));
    fireEvent.pointerMove(window, point(250));
    fireEvent.pointerUp(window, point(250));
    expect(getSide()).toBe('right');
  });

  it('accepts the next activation when a swipe sends no click', async () => {
    const { pocket } = renderTrack();
    fireEvent.pointerDown(pocket, point(300));
    fireEvent.pointerMove(window, point(200));
    fireEvent.pointerUp(window, point(200));
    await new Promise((resolve) => setTimeout(resolve));
    fireEvent.click(pocket);

    expect(onChoose).toHaveBeenCalledOnce();
  });

  it('keeps taps as taps', () => {
    const { pocket } = renderTrack();
    fireEvent.pointerDown(pocket, point(300));
    fireEvent.pointerMove(window, point(297));
    fireEvent.pointerUp(window, point(297));
    fireEvent.click(pocket);

    expect(onChoose).toHaveBeenCalledOnce();
    expect(getSide()).toBe('right');
  });

  it.each([
    ['a vertical scroll', () => fireEvent.pointerMove(window, point(290, 80))],
    ['a cancelled gesture', () => fireEvent.pointerCancel(window)],
    [
      'a second finger',
      () => fireEvent.pointerDown(document.body, { ...point(50), isPrimary: false }),
    ],
  ])('ignores %s', (_, interrupt) => {
    const { pocket, track } = renderTrack();
    fireEvent.pointerDown(pocket, point(300));
    interrupt();
    fireEvent.pointerMove(window, point(100));
    fireEvent.pointerUp(window, point(100));

    expect(getSide()).toBe('right');
    expect(track.style.getPropertyValue('--swipe')).toBe('');
  });

  it('ignores other fingers and buttons', () => {
    const { pocket } = renderTrack();
    fireEvent.pointerDown(pocket, { ...point(300), button: 2 });
    fireEvent.pointerUp(window, point(100));
    fireEvent.pointerDown(pocket, point(300));
    fireEvent.pointerMove(window, { ...point(100), isPrimary: false });
    fireEvent.pointerUp(window, { ...point(100), isPrimary: false });

    expect(getSide()).toBe('right');
  });
});
