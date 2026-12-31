import { afterEach, describe, expect, it, vi } from 'vitest';

import { createServices } from './createServices';

const settings = {
  SUPABASE_PUBLISHABLE_KEYS: '{"default":"public"}',
  SUPABASE_SECRET_KEYS: '{"default":"secret"}',
  SUPABASE_URL: 'https://project.test',
};

const image = { bytes: new Uint8Array([1]), type: 'image/png' };

const setup = (body: unknown, status = 200) => {
  const send = vi.fn<typeof fetch>(async () => Response.json(body, { status }));
  vi.stubGlobal('fetch', send);
  const getRequest = () => {
    const [address, init] = send.mock.calls[0] ?? [];
    return {
      headers: new Headers(init?.headers),
      path: new URL(String(address)).pathname,
    };
  };
  return { getRequest, services: createServices(settings) };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createServices', () => {
  it('asks the sign-in service who sent the request', async () => {
    const { getRequest, services } = setup({ id: 'user' });

    expect(await services.getUserId('token')).toBe('user');
    expect(getRequest().path).toBe('/auth/v1/user');
    expect(getRequest().headers.get('Authorization')).toBe('Bearer token');
  });

  it('separates a refused session from a failure', async () => {
    expect(await setup({ msg: 'expired' }, 403).services.getUserId('token')).toBeNull();
    await expect(setup({}, 500).services.getUserId('token')).rejects.toThrow();
  });

  it.each([
    [99, true],
    [100, false],
  ])(
    'reads the space with the rights of the account, %i of 100',
    async (used, result) => {
      const { getRequest, services } = setup({ storageBytes: { limit: 100, used } });

      expect(await services.hasSpace('token')).toBe(result);
      expect(getRequest().headers.get('Authorization')).toBe('Bearer token');
      expect(getRequest().headers.get('apikey')).toBe('public');
    },
  );

  it('stores the file with the secret key and never replaces one', async () => {
    const { getRequest, services } = setup({ Key: 'path' });
    await services.store('user/asset/original', image);

    expect(getRequest().path).toBe('/storage/v1/object/artwork/user/asset/original');
    expect(getRequest().headers.get('apikey')).toBe('secret');
    expect(getRequest().headers.get('Content-Type')).toBe('image/png');
    expect(getRequest().headers.get('x-upsert')).toBe('false');
  });

  it('surfaces failures', async () => {
    const { services } = setup({ message: 'Denied' }, 400);

    await expect(services.hasSpace('token')).rejects.toMatchObject({ message: 'Denied' });
    await expect(services.store('path', image)).rejects.toThrow('Denied');
  });
});
