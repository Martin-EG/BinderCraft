import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { artworkStorage } from '@features/artwork/data/artworkStorage';
import { designRepository } from '@features/artwork/data/designRepository';
import { testDesign } from '@features/artwork/testing/designFixture';

import { binderRepository } from './binderRepository';
import { removeBinderWithArtwork } from './removeBinderWithArtwork';

beforeEach(async () => {
  localStorage.clear();
  await binderRepository.save({ ...buildBinder(), revision: 0 });
  await designRepository.save({ ...testDesign, revision: 0 });
});
afterEach(() => vi.restoreAllMocks());

describe('removeBinderWithArtwork', () => {
  it('deletes the images of the binder', async () => {
    const remove = vi.spyOn(artworkStorage, 'remove');
    await removeBinderWithArtwork('binder');

    expect(await binderRepository.list()).toEqual([]);
    expect(remove).toHaveBeenCalledExactlyOnceWith([testDesign.assetId]);
  });

  it('keeps everything when its images cannot be listed', async () => {
    vi.spyOn(designRepository, 'list').mockRejectedValue(new Error('Offline'));

    await expect(removeBinderWithArtwork('binder')).rejects.toThrow('Offline');
    expect(await binderRepository.list()).toHaveLength(1);
  });
});
