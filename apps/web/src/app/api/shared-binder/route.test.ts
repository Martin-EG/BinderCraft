import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createVisitorClient } from '@features/share/data/createVisitorClient';
import { readSharedBinder } from '@features/share/data/readSharedBinder';
import { testToken } from '@features/share/testing/sharedFixture';

import { POST } from './route';

vi.mock('@features/share/data/createVisitorClient', () => ({
  createVisitorClient: vi.fn(),
}));
vi.mock('@features/share/data/readSharedBinder', () => ({ readSharedBinder: vi.fn() }));

const post = (body: string) =>
  POST(new Request('http://localhost/api/shared-binder', { method: 'POST', body }));

beforeEach(() => {
  vi.mocked(readSharedBinder).mockReset();
});

describe('shared binder route', () => {
  it('returns the binder without letting it be cached', async () => {
    vi.mocked(readSharedBinder).mockResolvedValue({ previewUrls: {} });
    const response = await post(JSON.stringify({ token: testToken }));

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ previewUrls: {} });
    expect(createVisitorClient).toHaveBeenCalledWith(testToken);
  });

  it('answers the same way for unknown and malformed links', async () => {
    vi.mocked(readSharedBinder).mockResolvedValue(null);

    expect((await post(JSON.stringify({ token: testToken }))).status).toBe(404);
    expect((await post(JSON.stringify({ token: 'short' }))).status).toBe(404);
    expect((await post('not json')).status).toBe(404);
    expect(readSharedBinder).toHaveBeenCalledOnce();
  });

  it('reports a link that is opened too often', async () => {
    vi.mocked(readSharedBinder).mockRejectedValue({ code: 'PT429' });

    expect((await post(JSON.stringify({ token: testToken }))).status).toBe(429);
  });

  it('reports service failures without details', async () => {
    vi.mocked(readSharedBinder).mockRejectedValue(new Error('Secret detail'));
    const response = await post(JSON.stringify({ token: testToken }));

    expect(response.status).toBe(502);
    expect(await response.text()).toBe('null');
  });
});
