import { afterEach, describe, expect, it, vi } from 'vitest';

import { getSupabaseClient } from './getSupabaseClient';

afterEach(() => vi.unstubAllEnvs());

describe('getSupabaseClient', () => {
  it('shares one browser client', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:1');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'public');

    expect(getSupabaseClient()).toBe(getSupabaseClient());
  });
});
