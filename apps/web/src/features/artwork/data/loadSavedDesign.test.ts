import { beforeEach, describe, expect, it } from 'vitest';

import { testDesign } from '../testing/designFixture';
import { designRepository } from './designRepository';
import { loadSavedDesign } from './loadSavedDesign';

beforeEach(() => localStorage.clear());

describe('loadSavedDesign', () => {
  it('loads the settings and original image of one page', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });

    expect(await loadSavedDesign('binder', testDesign.faceId)).toMatchObject({
      design: testDesign,
      original: { type: 'image/png' },
    });
    expect(await loadSavedDesign('binder', 'other')).toBeNull();
  });
});
