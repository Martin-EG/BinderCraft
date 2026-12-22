import { afterEach, describe, expect, it, vi } from 'vitest';

import { getSupabaseConfig } from './getSupabaseConfig';

afterEach(() => vi.unstubAllEnvs());

describe('getSupabaseConfig', () => {
  it('reads the public project settings', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:1');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'public');

    expect(getSupabaseConfig()).toEqual({
      url: 'http://localhost:1',
      publishableKey: 'public',
    });
  });

  it('explains missing settings', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');

    expect(getSupabaseConfig).toThrow('.env.example');
  });
});
