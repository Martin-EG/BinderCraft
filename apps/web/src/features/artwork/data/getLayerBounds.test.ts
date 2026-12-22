import { expect, it } from 'vitest';

import { getLayerBounds } from './getLayerBounds';

it('converts percentages to millimeters on the artboard', () => {
  const artboard = { height: 100, width: 200 };

  expect(
    getLayerBounds({ height: 50, width: 100 }, artboard, { scale: 50, x: 25, y: 100 }),
  ).toEqual({ height: 50, width: 100, x: 0, y: 75 });
});
