import { expect, it, vi } from 'vitest';

import { artworkStorage } from '@features/images/data/artworkStorage';

import { createFillLayer } from '../testing/createFillLayer';
import { testLayer } from '../testing/designFixture';
import { downloadOriginals } from './downloadOriginals';

it('downloads a repeated image once', async () => {
  const download = vi.spyOn(artworkStorage, 'downloadOriginal');
  const files = await downloadOriginals([
    testLayer,
    { ...testLayer, id: 'copy' },
    { ...testLayer, assetId: 'second' },
    createFillLayer(),
  ]);

  expect(Object.keys(files)).toEqual(['image', 'second']);
  expect(download).toHaveBeenCalledTimes(2);
});
