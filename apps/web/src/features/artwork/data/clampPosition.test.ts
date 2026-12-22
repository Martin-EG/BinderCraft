import { expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { clampPosition } from './clampPosition';

it('keeps a layer within reach of the artboard', () => {
  const layer = createEditedLayer({ scale: 50 });
  const artboard = { height: 200, width: 300 };

  expect(clampPosition(layer, artboard, { x: 40, y: 60 })).toEqual({ x: 40, y: 60 });
  expect(clampPosition(layer, artboard, { x: -500, y: 500 })).toEqual({
    x: -25,
    y: 125,
  });
});
