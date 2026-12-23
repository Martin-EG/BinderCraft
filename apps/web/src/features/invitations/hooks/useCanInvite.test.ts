import { waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { invitationRepository } from '../data/invitationRepository';
import { useCanInvite } from './useCanInvite';

afterEach(() => vi.restoreAllMocks());

it('knows whether this account can invite', async () => {
  vi.spyOn(invitationRepository, 'canInvite').mockResolvedValue(true);
  const { result } = renderFeatureHook(() => useCanInvite());
  await waitFor(() => expect(result.current.data).toBe(true));
});
