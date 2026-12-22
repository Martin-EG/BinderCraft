import { expect, it } from 'vitest';

import { togglePosition } from './togglePosition';

it('adds a missing pocket and removes an included one', () => {
  const first = { column: 0, row: 0 };
  const second = { column: 1, row: 0 };

  expect(togglePosition([first], second)).toEqual([first, second]);
  expect(togglePosition([first, second], { ...first })).toEqual([second]);
});
