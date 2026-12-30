import type * as SupabaseSsr from '@supabase/ssr';
import { createBrowserClient } from '@supabase/ssr';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getSupabaseClient } from './getSupabaseClient';
import { sessionCookieOptions } from './sessionCookieOptions';

vi.mock('@supabase/ssr', async (importOriginal) => {
  const original = await importOriginal<typeof SupabaseSsr>();
  return { ...original, createBrowserClient: vi.fn(original.createBrowserClient) };
});

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:1');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'public');
});
afterEach(() => vi.unstubAllEnvs());

describe('getSupabaseClient', () => {
  it('shares one browser client', () => {
    expect(getSupabaseClient()).toBe(getSupabaseClient());
  });

  it('uses the cookie settings of the session', () => {
    getSupabaseClient();

    expect(vi.mocked(createBrowserClient).mock.lastCall?.[2]).toEqual({
      cookieOptions: sessionCookieOptions,
    });
  });
});
