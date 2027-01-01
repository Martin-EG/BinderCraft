import { waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { moderationRepository } from '../data/moderationRepository';
import { useIsAdmin } from './useIsAdmin';

afterEach(() => vi.restoreAllMocks());

it('knows whether this account is an administrator', async () => {
  vi.spyOn(moderationRepository, 'isAdmin').mockResolvedValue(true);
  const { result } = renderFeatureHook(() => useIsAdmin());

  await waitFor(() => expect(result.current.data).toBe(true));
});
