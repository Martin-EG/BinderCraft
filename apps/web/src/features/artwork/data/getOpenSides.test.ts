import { expect, it } from 'vitest';

import { getOpenSides } from './getOpenSides';

const card = { pocket: 1, left: 100, top: 140, right: 200, bottom: 280 };

it('lists every side with space around the card', () => {
  expect(getOpenSides(card, { width: 300, height: 420 })).toEqual([
    'top',
    'right',
    'bottom',
    'left',
  ]);
});

it('ignores a side with only a margin', () => {
  expect(getOpenSides(card, { width: 225, height: 285 })).toEqual(['top', 'left']);
});
