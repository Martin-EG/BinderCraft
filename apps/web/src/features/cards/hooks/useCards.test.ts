import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { cardRepository } from '../data/cardRepository';
import { photoCard } from '../testing/photoCard';
import { useCards } from './useCards';

beforeEach(() => localStorage.clear());

describe('useCards', () => {
  it('loads the available cards', async () => {
    await cardRepository.save(photoCard);
    const { result } = renderFeatureHook(() => useCards());

    await waitFor(() => expect(result.current.data).toEqual([photoCard]));
  });
});
