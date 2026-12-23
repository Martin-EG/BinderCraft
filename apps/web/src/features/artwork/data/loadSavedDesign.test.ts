import { beforeEach, describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { createTestImage } from '@features/images/testing/createTestImage';

import { artworkFace } from '../testing/artworkFixture';
import { testDesign, testLayer } from '../testing/designFixture';
import { artworkUploads } from './artworkUploads';
import { designRepository } from './designRepository';
import { loadSavedDesign } from './loadSavedDesign';

const address = {
  binderId: 'binder',
  designId: testDesign.id,
  face: artworkFace,
  geometry: testTemplate.geometry,
};

beforeEach(() => localStorage.clear());

describe('loadSavedDesign', () => {
  it('loads layers and their stored images', async () => {
    const layers = [testLayer];
    await designRepository.save({ ...testDesign, layers, revision: 0 });
    const loaded = await loadSavedDesign(address);
    const file = loaded?.originals[testLayer.assetId];
    if (!file) throw new Error('Expected an image');

    expect(loaded).toMatchObject({ design: { revision: 1 }, layers });
    expect(await artworkUploads.upload({ ...createTestImage(), file })).toBe('image');
  });

  it('reports a missing design', async () => {
    expect(await loadSavedDesign(address)).toBeNull();
  });
});
