import { expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { resizeLayer } from './resizeLayer';

it('keeps the position unless a smaller layer would be out of reach', () => {
  const artboard = { height: 200, width: 300 };
  const layer = createEditedLayer({ x: 140, y: -40 });

  expect(resizeLayer(layer, artboard, 100)).toEqual({ scale: 100, x: 140, y: -40 });
  expect(resizeLayer(layer, artboard, 20)).toEqual({ scale: 20, x: 110, y: -10 });
});
