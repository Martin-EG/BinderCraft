import { expect, it } from 'vitest';

import { getPaintedArea } from './getPaintedArea';

it('leaves out a frame of the same width on every side', () => {
  expect(
    getPaintedArea({ pocket: 4, left: 0, top: 1122, right: 750, bottom: 2172 }),
  ).toEqual({ pocket: 4, left: 32, top: 1154, right: 718, bottom: 2140 });
});
