import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { invitationRepository } from '../data/invitationRepository';
import { useInvitations } from './useInvitations';

const invitation = { code: 'A1B2C3D4E5F6', maxUses: 10, useCount: 0 };

afterEach(() => vi.restoreAllMocks());

describe('useInvitations', () => {
  it('shows the saved list after each change', async () => {
    const list = vi.spyOn(invitationRepository, 'list').mockResolvedValue([]);
    vi.spyOn(invitationRepository, 'create').mockResolvedValue();
    const remove = vi.spyOn(invitationRepository, 'remove').mockResolvedValue();
    const { result } = renderFeatureHook(() => useInvitations());
    await waitFor(() => expect(result.current.invitations).toEqual([]));

    list.mockResolvedValue([invitation]);
    act(() => result.current.create());
    await waitFor(() => expect(result.current.invitations).toEqual([invitation]));

    list.mockResolvedValue([]);
    act(() => result.current.remove(invitation.code));
    await waitFor(() => expect(result.current.invitations).toEqual([]));
    expect(remove).toHaveBeenCalledExactlyOnceWith(invitation.code);
  });

  it('reports failures', async () => {
    vi.spyOn(invitationRepository, 'list').mockRejectedValue(new Error('Offline'));
    vi.spyOn(invitationRepository, 'create').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useInvitations());
    act(() => result.current.create());

    await waitFor(() => expect(result.current.hasLoadError).toBe(true));
    await waitFor(() => expect(result.current.hasActionError).toBe(true));
  });
});
