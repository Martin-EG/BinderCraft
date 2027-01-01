import { beforeEach, describe, expect, it } from 'vitest';

import { testDesign } from '../testing/designFixture';
import { copyFaceArtwork } from './copyFaceArtwork';
import { designRepository } from './designRepository';

beforeEach(() => localStorage.clear());

describe('copyFaceArtwork', () => {
  it('copies only the requested side with independent designs and images', async () => {
    const source = await designRepository.save({ ...testDesign, revision: 0 });
    await designRepository.save({
      ...testDesign,
      id: 'other',
      faceId: 'other',
      revision: 0,
    });

    const copies = await copyFaceArtwork('binder', [
      { sourceId: source.faceId, targetId: 'target' },
    ]);

    expect(copies).toHaveLength(1);
    expect(copies[0]).toMatchObject({ faceId: 'target', region: source.region });
    expect(copies[0]?.id).not.toBe(source.id);
    expect(copies[0]?.assetId).not.toBe(source.assetId);
  });
});
