import { expect, it } from 'vitest';

import { createTextLayer } from '../testing/createTextLayer';
import { testDesign, testLayer } from '../testing/designFixture';
import { listDesignAssets } from './listDesignAssets';

it('lists every stored file once', () => {
  const layers = [testLayer, { ...testLayer, id: 'copy' }, createTextLayer()];

  expect(listDesignAssets(testDesign)).toEqual(['asset']);
  expect(listDesignAssets({ ...testDesign, layers })).toEqual(['asset', 'image']);
});
