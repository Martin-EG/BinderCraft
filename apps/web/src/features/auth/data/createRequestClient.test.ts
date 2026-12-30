import type * as SupabaseSsr from '@supabase/ssr';
import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createRequestClient } from './createRequestClient';
import { sessionCookieOptions } from './sessionCookieOptions';

vi.mock('@supabase/ssr', async (importOriginal) => {
  const original = await importOriginal<typeof SupabaseSsr>();
  return { ...original, createServerClient: vi.fn(original.createServerClient) };
});

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:1');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'public');
});
afterEach(() => vi.unstubAllEnvs());

describe('createRequestClient', () => {
  it('uses the cookie settings of the session', () => {
    createRequestClient(new NextRequest('http://localhost/'));

    expect(vi.mocked(createServerClient).mock.lastCall?.[2]).toMatchObject({
      cookieOptions: sessionCookieOptions,
    });
  });

  it('reads request cookies and writes refreshed ones without caching', async () => {
    const request = new NextRequest('http://localhost/', {
      headers: { cookie: 'session=old' },
    });
    const { applySession } = createRequestClient(request);
    const cookies = vi.mocked(createServerClient).mock.lastCall?.[2].cookies;
    if (!cookies || !('getAll' in cookies)) throw new Error('Expected cookie methods');

    expect(await cookies.getAll()).toEqual([{ name: 'session', value: 'old' }]);
    await cookies.setAll?.([{ name: 'session', value: 'new', options: {} }], {
      'Cache-Control': 'private, no-store',
    });
    const response = applySession(NextResponse.next());

    expect(response.cookies.get('session')?.value).toBe('new');
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
  });
});
