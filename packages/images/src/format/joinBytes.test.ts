import { expect, it } from 'vitest';

import { joinBytes } from './joinBytes';

it('joins parts in order', () => {
  const parts = [new Uint8Array([1, 2]), new Uint8Array(), new Uint8Array([3])];

  expect(joinBytes(parts)).toEqual(new Uint8Array([1, 2, 3]));
  expect(joinBytes([])).toHaveLength(0);
});
