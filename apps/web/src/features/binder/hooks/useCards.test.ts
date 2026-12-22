import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { sampleCards } from '../data/sampleCards';
import { renderFeatureHook } from '../testing/renderFeature';
import { useCards } from './useCards';

beforeEach(() => localStorage.clear());

describe('useCards', () => {
  it('loads the available cards', async () => {
    const { result } = renderFeatureHook(() => useCards());

    await waitFor(() => expect(result.current.data).toEqual(sampleCards));
  });
});
