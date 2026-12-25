import { describe, expect, it } from 'vitest';

import { getKeyboardInset } from './getKeyboardInset';

describe('getKeyboardInset', () => {
  it.each([
    ['an open keyboard', { height: 360, offsetTop: 0, scale: 1 }, 300],
    ['a keyboard that moved the page', { height: 360, offsetTop: 100, scale: 1 }, 200],
    ['no keyboard', { height: 660, offsetTop: 0, scale: 1 }, 0],
    ['a zoomed page', { height: 330, offsetTop: 0, scale: 2 }, 0],
    ['an old browser', null, 0],
  ])('measures %s', (_, visibleArea, inset) => {
    expect(getKeyboardInset(660, visibleArea)).toBe(inset);
  });
});
