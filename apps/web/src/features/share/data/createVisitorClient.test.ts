import { afterEach, expect, it, vi } from 'vitest';

import { testToken } from '../testing/sharedFixture';
import { createVisitorClient } from './createVisitorClient';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('sends the token with file requests and never a session', async () => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:1');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'public');
  const request = vi.fn<typeof fetch>().mockImplementation(async () => Response.json([]));
  vi.stubGlobal('fetch', request);

  await createVisitorClient(testToken).storage.from('artwork').createSignedUrls(['a'], 1);
  const headers = new Headers(request.mock.lastCall?.[1]?.headers);

  expect(headers.get('x-share-token')).toBe(testToken);
  expect(headers.get('apikey')).toBe('public');
});
