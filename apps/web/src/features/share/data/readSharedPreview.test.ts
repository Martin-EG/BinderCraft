import { createClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { readSharedPreview } from './readSharedPreview';

const setup = (respond: () => Response) => {
  const request = vi.fn<typeof fetch>().mockImplementation(async () => respond());
  const client = createClient('http://localhost:1', 'public', {
    auth: { persistSession: false },
    global: { fetch: request },
  });
  return { read: () => readSharedPreview(client, 'owner', 'asset'), request };
};

describe('readSharedPreview', () => {
  it('downloads the preview, never the original', async () => {
    const { read, request } = setup(() => new Response('picture'));

    expect(await (await read())?.text()).toBe('picture');
    expect(String(request.mock.lastCall?.[0])).toBe(
      'http://localhost:1/storage/v1/object/artwork/owner/asset/preview',
    );
  });

  it('finds nothing when the link does not allow the picture', async () => {
    const { read } = setup(() =>
      Response.json({ message: 'Object not found', statusCode: '404' }, { status: 400 }),
    );

    expect(await read()).toBeNull();
  });

  it('reports failures', async () => {
    await expect(
      setup(() => Response.json({ message: 'Down' }, { status: 503 })).read(),
    ).rejects.toMatchObject({ message: 'Down' });
    await expect(
      setup(() => {
        throw new TypeError('Offline');
      }).read(),
    ).rejects.toThrow('Offline');
  });
});
