import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createVisitorClient } from '@features/share/data/createVisitorClient';
import { readSharedBinder } from '@features/share/data/readSharedBinder';
import { testToken } from '@features/share/testing/sharedFixture';

import { POST } from './route';

vi.mock('@features/share/data/createVisitorClient', () => ({
  createVisitorClient: vi.fn(),
}));
vi.mock('@features/share/data/readSharedBinder', () => ({ readSharedBinder: vi.fn() }));

const ownerId = '6f1c2f0e-3b8e-4a55-9d53-0d8f2f6f7a10';
const shared = {
  binderId: 'binder',
  content: { binder: { id: 'binder' }, previewUrls: {} },
  ownerId,
};
const post = (body: string) =>
  POST(new Request('http://localhost/api/shared-binder', { method: 'POST', body }));

beforeEach(() => {
  vi.mocked(readSharedBinder).mockReset();
});

describe('shared binder route', () => {
  it('returns the binder without letting it be cached', async () => {
    vi.mocked(readSharedBinder).mockResolvedValue(shared);
    const response = await post(JSON.stringify({ token: testToken }));

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual(shared.content);
    expect(createVisitorClient).toHaveBeenCalledWith(testToken);
  });

  it('lets the browser open the pictures of this binder', async () => {
    vi.mocked(readSharedBinder).mockResolvedValue(shared);
    const response = await post(JSON.stringify({ token: testToken }));
    const cookie = response.headers.get('set-cookie');

    expect(cookie).toContain(`shared-preview=${testToken}.${ownerId}`);
    expect(cookie).toContain('Path=/api/shared-preview/binder;');
    expect(cookie).toContain('HttpOnly');
  });

  it('stores nothing for a binder without pictures', async () => {
    vi.mocked(readSharedBinder).mockResolvedValue({ ...shared, ownerId: null });
    const response = await post(JSON.stringify({ token: testToken }));

    expect(response.headers.get('set-cookie')).toBeNull();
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
