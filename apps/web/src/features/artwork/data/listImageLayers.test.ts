import { expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { listImageLayers } from './listImageLayers';

it('keeps only layers with an image', () => {
  const image = createEditedLayer();

  expect(listImageLayers([createFillLayer(), image, createTextLayer()])).toEqual([image]);
});
