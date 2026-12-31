import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { sendWaitlistRequest } from './sendWaitlistRequest';

const request = vi.fn<typeof fetch>();
const entry = { email: 'ana@example.com', locale: 'es', trap: '' } as const;

const respond = (status: number) =>
  request.mockResolvedValue(new Response(null, { status }));

beforeEach(() => vi.stubGlobal('fetch', request));
afterEach(() => vi.unstubAllGlobals());

it.each([
  ['join', 'POST'],
  ['leave', 'DELETE'],
] as const)('sends a request to %s in the body', async (action, method) => {
  respond(204);

  expect(await sendWaitlistRequest(action, entry)).toBe('done');
  const [url, options] = request.mock.lastCall ?? [];
  expect(url).toBe('/api/waitlist');
  expect(options).toMatchObject({ body: JSON.stringify(entry), method });
});

it('separates a busy list from other failures', async () => {
  respond(429);
  expect(await sendWaitlistRequest('join', entry)).toBe('busy');

  respond(502);
  await expect(sendWaitlistRequest('join', entry)).rejects.toThrow('request failed');
});
