import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { useCardName } from './useCardName';

beforeEach(() => localStorage.clear());

describe('useCardName', () => {
  it('resolves names and labels missing cards', async () => {
    const { result } = renderFeatureHook(() => useCardName());

    expect(result.current('sample-1')).toBe('Mossfang');
    expect(result.current('missing')).toBe('Loading…');
    await waitFor(() => expect(result.current('missing')).toBe('Unknown card'));
  });
});
