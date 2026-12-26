import { expect, it } from 'vitest';

import { buildBinder } from '../testing/buildBinder';
import { setCover } from './setCover';

it('changes only the cover', () => {
  const binder = buildBinder();
  const cover = { coverCardId: 'a', coverColor: 'gold', hasCoverTitle: false } as const;

  expect(setCover(binder, cover)).toEqual({ ...binder, ...cover });
});
