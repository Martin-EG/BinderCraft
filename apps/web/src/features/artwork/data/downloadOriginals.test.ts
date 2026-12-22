import { expect, it, vi } from 'vitest';

import { testLayer } from '../testing/designFixture';
import { artworkStorage } from './artworkStorage';
import { downloadOriginals } from './downloadOriginals';

it('downloads a repeated image once', async () => {
  const download = vi.spyOn(artworkStorage, 'downloadOriginal');
  const files = await downloadOriginals([
    testLayer,
    { ...testLayer, id: 'copy' },
    { ...testLayer, assetId: 'second' },
  ]);

  expect(Object.keys(files)).toEqual(['image', 'second']);
  expect(download).toHaveBeenCalledTimes(2);
});
