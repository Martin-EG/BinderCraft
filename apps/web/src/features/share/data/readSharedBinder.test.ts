import { createClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { testToken } from '../testing/sharedFixture';
import { readSharedBinder } from './readSharedBinder';

const previews = [
  { assetId: 'a', path: 'owner/a/preview' },
  { assetId: 'b', path: 'owner/b/preview' },
];

const setup = (content: unknown, signed: unknown = [], status = 200) => {
  const request = vi.fn<typeof fetch>().mockImplementation(async (url) => {
    const isFile = String(url).includes('/storage/');
    return Response.json(isFile ? signed : content, { status: isFile ? status : 200 });
  });
  const client = createClient('http://localhost:1', 'public', {
    auth: { persistSession: false },
    global: { fetch: request },
  });
  return { read: () => readSharedBinder(client, testToken), request };
};

describe('readSharedBinder', () => {
  it('replaces storage paths with short-lived links', async () => {
    const { read, request } = setup({ binder: { id: 'binder' }, previews }, [
      { path: 'owner/a/preview', error: null, signedURL: '/object/sign/a?token=1' },
      { path: 'owner/b/preview', error: 'Not found', signedURL: null },
    ]);

    expect(await read()).toEqual({
      binder: { id: 'binder' },
      previewUrls: { a: 'http://localhost:1/storage/v1/object/sign/a?token=1' },
    });
    expect(JSON.parse(String(request.mock.lastCall?.[1]?.body))).toEqual({
      expiresIn: 600,
      paths: ['owner/a/preview', 'owner/b/preview'],
    });
  });

  it('returns nothing for a link that is off', async () => {
    const { read, request } = setup(null);

    expect(await read()).toBeNull();
    expect(request).toHaveBeenCalledOnce();
  });

  it('skips file links when there are no pictures', async () => {
    const { read, request } = setup({ previews: [] });

    expect(await read()).toEqual({ previewUrls: {} });
    expect(request).toHaveBeenCalledOnce();
  });

  it('reports failures', async () => {
    await expect(
      setup({ previews }, { message: 'Down' }, 500).read(),
    ).rejects.toMatchObject({ message: 'Down' });

    const failing = createClient('http://localhost:1', 'public', {
      auth: { persistSession: false },
      global: { fetch: async () => Response.json({ code: 'X' }, { status: 400 }) },
    });
    await expect(readSharedBinder(failing, testToken)).rejects.toMatchObject({
      code: 'X',
    });
  });
});
