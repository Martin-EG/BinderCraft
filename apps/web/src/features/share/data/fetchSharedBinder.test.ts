import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSharedContent } from '../testing/createSharedContent';
import { testShared, testToken } from '../testing/sharedFixture';
import { fetchSharedBinder } from './fetchSharedBinder';
import { TooManyRequestsError } from './TooManyRequestsError';

const request = vi.fn<typeof fetch>();

beforeEach(() => {
  request.mockReset();
  vi.stubGlobal('fetch', request);
});
afterEach(() => vi.unstubAllGlobals());

describe('fetchSharedBinder', () => {
  it('sends the token in the body, not in the address', async () => {
    request.mockResolvedValue(Response.json(createSharedContent()));

    expect(await fetchSharedBinder(testToken)).toEqual(testShared);
    const [url, options] = request.mock.lastCall ?? [];
    expect(url).toBe('/api/shared-binder');
    expect(options?.body).toBe(JSON.stringify({ token: testToken }));
  });

  it('separates unavailable links from failures', async () => {
    request.mockResolvedValue(Response.json(null, { status: 404 }));
    expect(await fetchSharedBinder(testToken)).toBeNull();

    request.mockResolvedValue(Response.json(null, { status: 502 }));
    await expect(fetchSharedBinder(testToken)).rejects.toThrow('could not be loaded');
  });

  it('separates too many requests from other failures', async () => {
    request.mockResolvedValue(Response.json(null, { status: 429 }));

    await expect(fetchSharedBinder(testToken)).rejects.toThrow(TooManyRequestsError);
  });

  it('does not ask about incomplete tokens', async () => {
    expect(await fetchSharedBinder('')).toBeNull();
    expect(request).not.toHaveBeenCalled();
  });
});
