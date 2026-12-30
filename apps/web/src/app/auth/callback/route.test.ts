import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createRequestClient } from '@features/auth/data/createRequestClient';

import { GET } from './route';

vi.mock('@features/auth/data/createRequestClient', () => ({
  createRequestClient: vi.fn(),
}));

const exchangeCodeForSession = vi.fn();

const open = async (query: string) => {
  const response = await GET(new NextRequest(`http://localhost/auth/callback${query}`));
  return response.headers.get('location');
};

beforeEach(() => {
  exchangeCodeForSession.mockReset().mockResolvedValue({ error: null });
  vi.mocked(createRequestClient).mockReturnValue({
    client: { auth: { exchangeCodeForSession } },
    applySession: (response: unknown) => response,
  } as unknown as ReturnType<typeof createRequestClient>);
});

describe('auth callback', () => {
  it('exchanges the code and opens the requested page', async () => {
    expect(await open('?code=abc&next=/reset-password')).toBe(
      'http://localhost/reset-password',
    );
    expect(exchangeCodeForSession).toHaveBeenCalledExactlyOnceWith('abc');
  });

  it('never redirects to another site', async () => {
    expect(await open('?code=abc&next=//evil.test')).toBe('http://localhost/binders');
  });

  it('explains missing and expired codes', async () => {
    expect(await open('')).toBe('http://localhost/login?error=link');
    exchangeCodeForSession.mockResolvedValue({ error: new Error('Expired') });
    expect(await open('?code=old')).toBe('http://localhost/login?error=link');
  });
});
