import { expect, it } from 'vitest';

import { describeOpenSides } from './describeOpenSides';

const card = { pocket: 1, left: 100, top: 140, right: 200, bottom: 280 };

it('describes every side with space around the card', () => {
  const lines = describeOpenSides(card, { width: 300, height: 420 });

  expect(lines).toHaveLength(4);
  expect(lines[0]).toContain('Above it');
  expect(lines[1]).toContain('To the right of it');
  expect(lines[2]).toContain('Below it');
  expect(lines[3]).toContain('To the left of it');
});

it('ignores a side with only a margin', () => {
  const corner = { ...card, left: 5, right: 105, top: 140, bottom: 280 };
  const lines = describeOpenSides(corner, { width: 220, height: 285 });

  expect(lines).toHaveLength(2);
  expect(lines[0]).toContain('Above it');
  expect(lines[1]).toContain('To the right of it');
});
