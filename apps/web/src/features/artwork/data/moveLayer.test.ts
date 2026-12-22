import { expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { moveLayer } from './moveLayer';

it('moves by a distance in millimeters within the allowed range', () => {
  const layer = createEditedLayer();
  const artboard = { height: 200, width: 300 };

  expect(moveLayer(layer, artboard, { x: 30, y: -10.55 })).toEqual({ x: 60, y: 44.7 });
  expect(moveLayer(layer, artboard, { x: 9000, y: 0 })).toEqual({ x: 150, y: 50 });
});
