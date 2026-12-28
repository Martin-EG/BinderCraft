import { expect, it } from 'vitest';

import { createFillLayer } from '../testing/createFillLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { testLayer } from '../testing/designFixture';
import { layerSchema } from './layerSchema';
import { NO_MASK } from './maskOptions';

it('reads every kind of layer and rejects unknown ones', () => {
  const layers = [testLayer, createTextLayer(), createFillLayer()];

  expect(layers.map((layer) => layerSchema.parse(layer))).toEqual(layers);
  expect(layerSchema.safeParse({ ...testLayer, kind: 'video' }).success).toBe(false);
  expect(layerSchema.safeParse({ ...createTextLayer(), font: 'other' }).success).toBe(
    false,
  );
});

it('opens images saved before masks', () => {
  const isMaskSetting = ([key]: [string, unknown]) => key in NO_MASK;
  const older = Object.fromEntries(
    Object.entries(testLayer).filter((entry) => !isMaskSetting(entry)),
  );

  expect(layerSchema.parse(older)).toEqual({ ...older, ...NO_MASK });
  expect(layerSchema.safeParse({ ...testLayer, mask: 'cloud' }).success).toBe(false);
});

it('reads the pockets of a layer and opens layers saved without them', () => {
  const pockets = [{ column: 1, row: 0 }];
  const older = { ...createTextLayer(), pockets: undefined };

  expect(layerSchema.parse({ ...testLayer, pockets })).toEqual({ ...testLayer, pockets });
  expect(layerSchema.parse(older)).toEqual(createTextLayer());
  expect(layerSchema.safeParse({ ...testLayer, pockets: [1] }).success).toBe(false);
});
