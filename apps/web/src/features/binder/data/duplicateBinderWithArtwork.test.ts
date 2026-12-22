import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { artworkStorage } from '@features/artwork/data/artworkStorage';
import { designRepository } from '@features/artwork/data/designRepository';
import { testDesign } from '@features/artwork/testing/designFixture';

import { binderRepository } from './binderRepository';
import { duplicateBinderWithArtwork } from './duplicateBinderWithArtwork';

const binder = buildBinder();

beforeEach(async () => {
  localStorage.clear();
  await binderRepository.save({ ...binder, revision: 0 });
  await designRepository.save({ ...testDesign, revision: 0 });
});
afterEach(() => vi.restoreAllMocks());

describe('duplicateBinderWithArtwork', () => {
  it('copies pages and designs', async () => {
    const copy = await duplicateBinderWithArtwork(binder, 'Copy');
    const designs = await designRepository.list(copy.id);

    expect(copy.name).toBe('Copy');
    expect(designs.map(({ faceId }) => faceId)).toContain(copy.leaves[0]?.front.id);
  });

  it('leaves no partial copy behind', async () => {
    vi.spyOn(artworkStorage, 'copy').mockRejectedValue(new Error('Offline'));

    await expect(duplicateBinderWithArtwork(binder, 'Copy')).rejects.toThrow('Offline');
    expect((await binderRepository.list()).map(({ name }) => name)).toEqual([
      'Test binder',
    ]);
  });
});
