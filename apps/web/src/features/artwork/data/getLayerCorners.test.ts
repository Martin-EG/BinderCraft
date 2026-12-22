import { expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { getLayerCorners } from './getLayerCorners';

it('follows the rotation of a layer', () => {
  const artboard = { height: 200, width: 300 };
  const layer = createEditedLayer({ scale: 50 });
  expect(getLayerCorners(layer, artboard)).toEqual([
    { x: 75, y: 50 },
    { x: 225, y: 50 },
    { x: 225, y: 150 },
    { x: 75, y: 150 },
  ]);

  const [first] = getLayerCorners({ ...layer, rotation: 90 }, artboard);
  expect(first.x).toBeCloseTo(200);
  expect(first.y).toBeCloseTo(25);
});
