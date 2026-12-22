import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { artworkStorage } from './artworkStorage';
import { discardAsset } from './discardAsset';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('discardAsset', () => {
  it('removes the files', async () => {
    await artworkStorage.copy('source', 'asset');
    await discardAsset('asset');

    expect(localStorage.getItem('cloud:assets')).toBe('[]');
  });

  it('ignores failures', async () => {
    vi.spyOn(artworkStorage, 'remove').mockRejectedValue(new Error('Offline'));

    await expect(discardAsset('asset')).resolves.toBeUndefined();
  });
});
