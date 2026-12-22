import { expect, it } from 'vitest';

import { getPositionRange } from './getPositionRange';

it('lets a layer reach the outside of every edge', () => {
  const artboard = { height: 100, width: 200 };

  expect(getPositionRange({ height: 100, width: 100 }, artboard, 100)).toEqual({
    x: { max: 150, min: -50 },
    y: { max: 200, min: -100 },
  });
});

it('limits the reach of extreme images to positions that can be saved', () => {
  const artboard = { height: 100, width: 100 };

  expect(getPositionRange({ height: 1, width: 1000 }, artboard, 400).x).toEqual({
    max: 10_000,
    min: -9900,
  });
});
