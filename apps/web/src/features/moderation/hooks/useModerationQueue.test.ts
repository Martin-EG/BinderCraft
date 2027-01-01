import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { moderationRepository } from '../data/moderationRepository';
import { testQueue } from '../testing/testQueue';
import { useModerationQueue } from './useModerationQueue';

const request = { binderId: 'reported', decision: 'block' } as const;
const empty = { blocked: [], cases: [], decisions: [] };

afterEach(() => vi.restoreAllMocks());

describe('useModerationQueue', () => {
  it('reads the queue again after a decision', async () => {
    const read = vi.spyOn(moderationRepository, 'readQueue').mockResolvedValue(testQueue);
    const decide = vi.spyOn(moderationRepository, 'decide').mockResolvedValue();
    const { result } = renderFeatureHook(() => useModerationQueue());
    await waitFor(() => expect(result.current.queue).toEqual(testQueue));

    read.mockResolvedValue(empty);
    act(() => result.current.decide(request));
    await waitFor(() => expect(result.current.queue).toEqual(empty));
    expect(decide).toHaveBeenCalledExactlyOnceWith(request);
  });

  it('reports failures', async () => {
    vi.spyOn(moderationRepository, 'readQueue').mockRejectedValue(new Error('Offline'));
    vi.spyOn(moderationRepository, 'decide').mockRejectedValue(new Error('Offline'));
    const { result } = renderFeatureHook(() => useModerationQueue());
    act(() => result.current.decide(request));

    await waitFor(() => expect(result.current.hasLoadError).toBe(true));
    await waitFor(() => expect(result.current.hasActionError).toBe(true));
  });
});
