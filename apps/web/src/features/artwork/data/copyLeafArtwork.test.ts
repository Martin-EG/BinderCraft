import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { duplicateLeaf } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';

import { testDesign } from '../testing/designFixture';
import { copyLeafArtwork } from './copyLeafArtwork';
import { designRepository } from './designRepository';

const { id: binderId, leaves } = buildBinder([{}, {}]);
const sources = leaves.slice(1);
const copies = sources.map((leaf) => duplicateLeaf(leaf, () => crypto.randomUUID()));

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('copyLeafArtwork', () => {
  it('copies only the designs of the given leaves to the matching side', async () => {
    await designRepository.save({ ...testDesign, faceId: 'leaf-1-back', revision: 0 });
    await designRepository.save({ ...testDesign, id: 'other', revision: 0 });
    await copyLeafArtwork({ binderId, copies, sources });
    const designs = await designRepository.list(binderId);
    const copied = designs.find(({ faceId }) => faceId === copies[0]?.back.id);

    expect(designs).toHaveLength(3);
    expect(copied).toMatchObject({ region: testDesign.region, revision: 1 });
    expect(copied?.id).not.toBe(testDesign.id);
    expect(copied?.assetId).not.toBe(testDesign.assetId);
  });

  it('removes copied images when the design cannot be saved', async () => {
    await designRepository.save({ ...testDesign, faceId: 'leaf-1-front', revision: 0 });
    vi.spyOn(designRepository, 'save').mockRejectedValue(new Error('Offline'));

    await expect(copyLeafArtwork({ binderId, copies, sources })).rejects.toThrow(
      'Offline',
    );
    expect(localStorage.getItem('cloud:assets')).toBe('[]');
  });
});
