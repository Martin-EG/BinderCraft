import { beforeEach, describe, expect, it } from 'vitest';

import { artworkStorage } from '@features/images/data/artworkStorage';

import { testDesign } from '../testing/designFixture';
import { designRepository } from './designRepository';
import { removeFaceDesign } from './removeFaceDesign';

beforeEach(() => localStorage.clear());

describe('removeFaceDesign', () => {
  it('deletes the settings and the image', async () => {
    await artworkStorage.copy('source', testDesign.assetId);
    await designRepository.save({ ...testDesign, revision: 0 });
    await removeFaceDesign(testDesign);

    expect(await designRepository.list('binder')).toEqual([]);
    expect(localStorage.getItem('cloud:assets')).toBe('[]');
  });
});
