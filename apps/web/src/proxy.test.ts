import { NextRequest, NextResponse } from 'next/server';
import { describe, expect, it, vi } from 'vitest';

import { updateSession } from '@features/auth/data/updateSession';

import { config, proxy } from './proxy';

vi.mock('@features/auth/data/updateSession', () => ({ updateSession: vi.fn() }));

describe('proxy', () => {
  it('checks the session on every page', async () => {
    const response = NextResponse.next();
    vi.mocked(updateSession).mockResolvedValue(response);

    expect(await proxy(new NextRequest('http://localhost/'))).toBe(response);
  });

  it.each([
    ['/', true],
    ['/binders/1', true],
    ['/_next/static/chunk.js', false],
  ])('matches %s: %s', (pathname, expected) => {
    expect(new RegExp(`^${config.matcher[0]}$`).test(pathname)).toBe(expected);
  });
});
