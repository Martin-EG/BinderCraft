import { NextRequest, NextResponse } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { updateSession } from '@features/auth/data/updateSession';

import { config, proxy } from './proxy';

vi.mock('@features/auth/data/updateSession', () => ({ updateSession: vi.fn() }));

afterEach(() => vi.unstubAllEnvs());

describe('proxy', () => {
  it('checks the session and sends a new script policy with every page', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:1');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'public');
    vi.mocked(updateSession).mockImplementation(async () => NextResponse.next());
    const request = new NextRequest('http://localhost/');
    const responses = [await proxy(request), await proxy(request)];
    const policies = responses.map(({ headers }) =>
      headers.get('Content-Security-Policy'),
    );
    const forwarded = vi.mocked(updateSession).mock.calls.map(([, headers]) => headers);

    expect(policies[0]).not.toBe(policies[1]);
    expect(forwarded.map((headers) => headers?.get('Content-Security-Policy'))).toEqual(
      policies,
    );
    expect(policies[0]).toContain(`'nonce-${forwarded[0]?.get('x-nonce')}'`);
  });

  it('refuses too many shared views before any other work', async () => {
    vi.mocked(updateSession).mockReset();
    vi.mocked(updateSession).mockImplementation(async () => NextResponse.next());
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:1');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'public');
    const request = new NextRequest('http://localhost/api/shared-binder', {
      headers: { 'x-real-ip': '10.0.0.1' },
      method: 'POST',
    });
    const statuses: number[] = [];
    for (let view = 0; view < 61; view += 1) statuses.push((await proxy(request)).status);

    expect(statuses.lastIndexOf(200)).toBe(59);
    expect(statuses[60]).toBe(429);
    expect(updateSession).toHaveBeenCalledTimes(60);
  });

  it.each([
    ['/', true],
    ['/binders/1', true],
    ['/_next/static/chunk.js', false],
    ['/_next/image', false],
    ['/favicon.ico', false],
    ['/icon.svg', false],
    ['/favicon.icox', true],
    ['/icon.svg/missing', true],
  ])('matches %s: %s', (pathname, expected) => {
    expect(new RegExp(`^${config.matcher[0]}$`).test(pathname)).toBe(expected);
  });
});
