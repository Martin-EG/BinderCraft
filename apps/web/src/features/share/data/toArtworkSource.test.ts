import { expect, it } from 'vitest';

import { testShared } from '../testing/sharedFixture';
import { toArtworkSource } from './toArtworkSource';

it('serves only the shared artwork', async () => {
  expect(await toArtworkSource(testShared).loadArtwork('binder')).toEqual([
    { design: testShared.designs[0], previewUrl: 'https://files/asset' },
  ]);

  const broken = toArtworkSource({ ...testShared, previewUrls: {} });
  await expect(broken.loadArtwork('binder')).rejects.toThrow('missing');
});
