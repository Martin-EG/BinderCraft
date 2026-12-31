import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createAnonymousClient } from '@features/auth/data/createAnonymousClient';
import { createSupabaseStub } from '@features/common/testing/createSupabaseStub';
import { CONSENT_VERSION } from '@features/landing/data/waitlistSchema';

import { DELETE, POST } from './route';

vi.mock('@features/auth/data/createAnonymousClient', () => ({
  createAnonymousClient: vi.fn(),
}));

const entry = { email: 'ana@example.com', locale: 'es', trap: '' };
const createRequest = (method: string, body: string, type = 'application/json') =>
  new Request('http://localhost/api/waitlist', {
    method,
    body,
    headers: { 'Content-Type': type },
  });
const post = (body: unknown) => POST(createRequest('POST', JSON.stringify(body)));
const setup = (status: number, body?: unknown) => {
  const stub = createSupabaseStub(status, body);
  vi.mocked(createAnonymousClient).mockReturnValue(stub.getClient());
  return stub;
};

beforeEach(() => vi.mocked(createAnonymousClient).mockReset());

describe('waitlist route', () => {
  it('adds an email with the accepted text', async () => {
    const { readRequest } = setup(204);

    expect((await post(entry)).status).toBe(204);
    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/join_waitlist');
    expect(readRequest().body).toEqual({
      consent_version: CONSENT_VERSION,
      email: 'ana@example.com',
      locale: 'es',
    });
  });

  it('removes an email', async () => {
    const { readRequest } = setup(204);
    const response = await DELETE(createRequest('DELETE', JSON.stringify(entry)));

    expect(response.status).toBe(204);
    expect(readRequest().url.pathname).toBe('/rest/v1/rpc/leave_waitlist');
    expect(readRequest().body).toEqual({ email: 'ana@example.com' });
  });

  it('refuses malformed requests', async () => {
    expect((await POST(createRequest('POST', 'not json'))).status).toBe(400);
    expect((await post({ ...entry, email: 'ana' })).status).toBe(400);
    expect(createAnonymousClient).not.toHaveBeenCalled();
  });

  it.each(['text/plain', 'text/plain; application/json', 'application/jsonp'])(
    'refuses %s, which other sites could send from the browser of a visitor',
    async (type) => {
      const body = JSON.stringify(entry);

      expect((await POST(createRequest('POST', body, type))).status).toBe(415);
      expect((await DELETE(createRequest('DELETE', body, type))).status).toBe(415);
      expect(createAnonymousClient).not.toHaveBeenCalled();
    },
  );

  it('accepts JSON with a character set', async () => {
    setup(204);
    const type = 'application/json; charset=utf-8';

    expect((await POST(createRequest('POST', JSON.stringify(entry), type))).status).toBe(
      204,
    );
  });

  it('answers programs that fill the hidden field without saving', async () => {
    expect((await post({ ...entry, trap: 'https://spam.example' })).status).toBe(204);
    expect(createAnonymousClient).not.toHaveBeenCalled();
  });

  it('separates a busy list from failures without details', async () => {
    setup(429, { code: 'PT429', message: 'Too many requests' });
    expect((await post(entry)).status).toBe(429);

    setup(500, { code: 'XX000', message: 'Secret detail' });
    const response = await post(entry);
    expect(response.status).toBe(502);
    expect(await response.text()).toBe('');
  });
});
