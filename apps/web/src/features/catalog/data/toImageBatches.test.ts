import { expect, it } from 'vitest';

import { toImageBatches } from './toImageBatches';

it('splits long lists and keeps every card', () => {
  const cardIds = Array.from({ length: 401 }, (_, index) => `old-${index}`);
  const batches = toImageBatches(cardIds);

  expect(batches.map(({ length }) => length)).toEqual([200, 200, 1]);
  expect(batches.flat()).toEqual(cardIds);
  expect(toImageBatches([])).toEqual([]);
});
