import { expect, it } from 'vitest';

import { testShared } from '../testing/sharedFixture';
import { toCardSource } from './toCardSource';

it('serves only the shared cards and photos', async () => {
  const source = toCardSource(testShared);

  expect(await source.loadCards()).toEqual(testShared.cards);
  expect(await source.loadPhotoUrls([])).toBe(testShared.previewUrls);
});
