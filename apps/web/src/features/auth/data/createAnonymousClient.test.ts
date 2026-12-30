import { afterEach, expect, it, vi } from 'vitest';

import { createAnonymousClient } from './createAnonymousClient';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('calls the database without a session and with the given headers', async () => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:1');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'public');
  const request = vi.fn<typeof fetch>().mockImplementation(async () => Response.json([]));
  vi.stubGlobal('fetch', request);

  await createAnonymousClient({ 'x-test': 'yes' }).rpc('anything');
  const headers = new Headers(request.mock.lastCall?.[1]?.headers);

  expect(headers.get('x-test')).toBe('yes');
  expect(headers.get('apikey')).toBe('public');
});
