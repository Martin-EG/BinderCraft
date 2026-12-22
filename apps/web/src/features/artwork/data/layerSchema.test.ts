import { expect, it } from 'vitest';

import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { testLayer } from '../testing/designFixture';
import { layerSchema } from './layerSchema';

it('reads every kind of layer and rejects unknown ones', () => {
  const layers = [testLayer, createTextLayer(), createFillLayer()];

  expect(layers.map((layer) => layerSchema.parse(layer))).toEqual(layers);
  expect(layerSchema.safeParse({ ...testLayer, kind: 'video' }).success).toBe(false);
  expect(layerSchema.safeParse({ ...createTextLayer(), font: 'other' }).success).toBe(
    false,
  );
});
