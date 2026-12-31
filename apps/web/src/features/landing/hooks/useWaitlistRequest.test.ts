import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { sendWaitlistRequest } from '../data/sendWaitlistRequest';
import { useWaitlistRequest } from './useWaitlistRequest';

vi.mock('../data/sendWaitlistRequest', () => ({ sendWaitlistRequest: vi.fn() }));

const entry = { email: 'ana@example.com', trap: '' };
const setup = () => {
  const { result } = renderFeatureHook(() => useWaitlistRequest('join'));
  act(() => result.current.send(entry));
  return result;
};

beforeEach(() => vi.mocked(sendWaitlistRequest).mockReset());

describe('useWaitlistRequest', () => {
  it('sends the entry with the language of the page', async () => {
    vi.mocked(sendWaitlistRequest).mockResolvedValue('done');
    const result = setup();

    await waitFor(() => expect(result.current.isDone).toBe(true));
    expect(result.current.errorCode).toBeNull();
    expect(sendWaitlistRequest).toHaveBeenCalledExactlyOnceWith('join', {
      ...entry,
      locale: 'en',
    });
  });

  it('explains a busy list and other failures', async () => {
    vi.mocked(sendWaitlistRequest).mockResolvedValueOnce('busy');
    const busy = setup();
    await waitFor(() => expect(busy.current.errorCode).toBe('busy'));
    expect(busy.current.isDone).toBe(false);

    vi.mocked(sendWaitlistRequest).mockRejectedValueOnce(new Error('Offline'));
    const offline = setup();
    await waitFor(() => expect(offline.current.errorCode).toBe('unknown'));
  });
});
