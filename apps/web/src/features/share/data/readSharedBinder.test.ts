import { createClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { testToken } from '../testing/sharedFixture';
import { readSharedBinder } from './readSharedBinder';

const binder = { id: 'binder' };

const setup = (content: unknown, status = 200) => {
  const request = vi
    .fn<typeof fetch>()
    .mockImplementation(async () => Response.json(content, { status }));
  const client = createClient('http://localhost:1', 'public', {
    auth: { persistSession: false },
    global: { fetch: request },
  });
  return { read: () => readSharedBinder(client, testToken), request };
};

describe('readSharedBinder', () => {
  it('replaces storage paths with addresses that do not name the owner', async () => {
    const { read, request } = setup({
      binder,
      previews: [
        { assetId: 'a', path: 'owner/a/preview' },
        { assetId: 'b', path: 'owner/b/preview' },
      ],
    });
    const shared = await read();

    expect(shared).toEqual({
      binderId: 'binder',
      content: {
        binder,
        previewUrls: {
          a: '/api/shared-preview/binder/a',
          b: '/api/shared-preview/binder/b',
        },
      },
      ownerId: 'owner',
    });
    expect(JSON.stringify(shared?.content)).not.toContain('owner');
    expect(request).toHaveBeenCalledOnce();
  });

  it('returns nothing for a link that is off', async () => {
    expect(await setup(null).read()).toBeNull();
  });

  it('needs no owner when there are no pictures', async () => {
    expect(await setup({ binder, previews: [] }).read()).toEqual({
      binderId: 'binder',
      content: { binder, previewUrls: {} },
      ownerId: null,
    });
  });

  it('reports failures', async () => {
    await expect(setup({ code: 'X' }, 400).read()).rejects.toMatchObject({ code: 'X' });
  });
});
