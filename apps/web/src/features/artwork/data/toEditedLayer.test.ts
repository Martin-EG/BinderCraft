import { expect, it } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { testLayer } from '../testing/designFixture';
import { toEditedLayer } from './toEditedLayer';

it('replaces stored file details with the opened image', () => {
  const layer = createEditedLayer();

  expect(toEditedLayer(testLayer, layer.image)).toEqual(layer);
});
