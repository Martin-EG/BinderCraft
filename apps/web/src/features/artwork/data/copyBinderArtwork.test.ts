import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { duplicateBinder } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';

import { testDesign } from '../testing/designFixture';
import { copyBinderArtwork } from './copyBinderArtwork';
import { designRepository } from './designRepository';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('copyBinderArtwork', () => {
  it('gives the matching page an independent design and image', async () => {
    await designRepository.save({ ...testDesign, faceId: 'leaf-1-back', revision: 0 });
    await designRepository.save({
      ...testDesign,
      faceId: 'removed',
      id: 'other',
      revision: 0,
    });
    const source = buildBinder([{}, {}]);
    const copy = duplicateBinder(source, 'Copy', () => crypto.randomUUID());
    await copyBinderArtwork(source, copy);
    const designs = await designRepository.list(copy.id);
    const copied = designs.find(({ faceId }) => faceId === copy.leaves[1]?.back.id);

    expect(designs).toHaveLength(3);
    expect(copied).toMatchObject({ region: testDesign.region, revision: 1 });
    expect(copied?.assetId).not.toBe(testDesign.assetId);
  });

  it('removes copied images when the design cannot be saved', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    vi.spyOn(designRepository, 'save').mockRejectedValue(new Error('Offline'));
    const source = buildBinder();
    const copy = duplicateBinder(source, 'Copy', () => crypto.randomUUID());

    await expect(copyBinderArtwork(source, copy)).rejects.toThrow('Offline');
    expect(localStorage.getItem('cloud:assets')).toBe('[]');
  });
});
