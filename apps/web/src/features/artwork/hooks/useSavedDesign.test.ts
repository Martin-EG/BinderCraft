import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderFeatureHook } from '@features/binder/testing/renderFeature';

import { designRepository } from '../data/designRepository';
import { artworkFace } from '../testing/artworkFixture';
import { testDesign } from '../testing/designFixture';
import { useSavedDesign } from './useSavedDesign';

const address = {
  binderId: 'binder',
  designId: testDesign.id,
  face: artworkFace,
  geometry: testTemplate.geometry,
};

beforeEach(() => localStorage.clear());

describe('useSavedDesign', () => {
  it('distinguishes a new design from a saved design', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    const saved = renderFeatureHook(() => useSavedDesign(address));
    const missing = renderFeatureHook(() =>
      useSavedDesign({ ...address, designId: 'other' }),
    );

    await waitFor(() => expect(saved.result.current.data?.design).toEqual(testDesign));
    await waitFor(() => expect(missing.result.current.data).toBeNull());
  });
});
