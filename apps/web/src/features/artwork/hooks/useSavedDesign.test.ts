import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { renderFeatureHook } from '@features/binder/testing/renderFeature';

import { designRepository } from '../data/designRepository';
import { testDesign } from '../testing/designFixture';
import { useSavedDesign } from './useSavedDesign';

beforeEach(() => localStorage.clear());

describe('useSavedDesign', () => {
  it('distinguishes a new design from a saved design', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    const saved = renderFeatureHook(() => useSavedDesign('binder', testDesign.id));
    const missing = renderFeatureHook(() => useSavedDesign('binder', 'other'));

    await waitFor(() => expect(saved.result.current.data?.design).toEqual(testDesign));
    await waitFor(() => expect(missing.result.current.data).toBeNull());
  });
});
