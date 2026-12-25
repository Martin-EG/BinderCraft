import { describe, expect, it } from 'vitest';

import { resolveSwipe } from './resolveSwipe';

const swipe = { canGoBack: true, canGoForward: true, duration: 600, width: 360 };

describe('resolveSwipe', () => {
  it.each([
    ['a long swipe to the left', -120, 600, 'forward'],
    ['a long swipe to the right', 120, 600, 'back'],
    ['a short slow swipe', -60, 600, null],
    ['a quick flick', -60, 120, 'forward'],
    ['a tiny quick move', 20, 120, null],
  ])('resolves %s', (_, distance, duration, turn) => {
    expect(resolveSwipe({ ...swipe, distance, duration })).toEqual({
      offset: distance,
      turn,
    });
  });

  it('resists at both covers', () => {
    expect(resolveSwipe({ ...swipe, canGoBack: false, distance: 200 })).toEqual({
      offset: 40,
      turn: null,
    });
    expect(resolveSwipe({ ...swipe, canGoForward: false, distance: -200 })).toEqual({
      offset: -40,
      turn: null,
    });
  });
});
