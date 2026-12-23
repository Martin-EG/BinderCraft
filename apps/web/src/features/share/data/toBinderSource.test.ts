import { expect, it } from 'vitest';

import { testShared } from '../testing/sharedFixture';
import { toBinderSource } from './toBinderSource';

it('serves only the shared content', async () => {
  const source = toBinderSource(testShared);

  expect(await source.loadCards()).toEqual(testShared.cards);
  expect(await source.loadPhotoUrls([])).toBe(testShared.previewUrls);
  expect(await source.loadArtwork('binder')).toEqual([
    { design: testShared.designs[0], previewUrl: 'https://files/asset' },
  ]);

  const broken = toBinderSource({ ...testShared, previewUrls: {} });
  await expect(broken.loadArtwork('binder')).rejects.toThrow('missing');
});
