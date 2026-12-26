import { expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { listCardIds } from './listCardIds';

it('lists every placed card once in page order', () => {
  const binder = buildBinder([
    { front: [[0, 0, 'b']], back: [[0, 0, 'a']] },
    { front: [[1, 1, 'b']], back: [[0, 1, 'c']] },
  ]);

  expect(listCardIds(binder)).toEqual(['b', 'a', 'c']);
});
