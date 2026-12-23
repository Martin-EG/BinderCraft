import { expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { getLayerBounds } from './getLayerBounds';
import { getPlacedBounds } from './getPlacedBounds';
import { getTextBounds } from './getTextBounds';

it('measures every kind of layer', () => {
  const artboard = { height: 100, width: 300 };
  const image = createEditedLayer({ scale: 50 });
  const text = createTextLayer();

  expect(getPlacedBounds(createFillLayer({ scale: 50 }), artboard)).toEqual({
    ...artboard,
    x: 0,
    y: 0,
  });
  expect(getPlacedBounds(image, artboard)).toEqual(
    getLayerBounds(image.image.source, artboard, image),
  );
  expect(getPlacedBounds({ ...image, mask: 'circle' }, artboard).width).toBe(100);
  expect(getPlacedBounds(text, artboard)).toEqual(getTextBounds(text, artboard));
});
