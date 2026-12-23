import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createRequestClient } from './createRequestClient';
import { updateSession } from './updateSession';

vi.mock('./createRequestClient', () => ({ createRequestClient: vi.fn() }));

const getClaims = vi.fn();
const applySession = vi.fn((response: unknown) => response);

beforeEach(() => {
  vi.mocked(createRequestClient).mockReturnValue({
    client: { auth: { getClaims } },
    applySession,
  } as unknown as ReturnType<typeof createRequestClient>);
});

describe('updateSession', () => {
  it('sends visitors to sign in', async () => {
    getClaims.mockResolvedValue({ data: null });
    const response = await updateSession(new NextRequest('http://localhost/binders/new'));

    expect(response.headers.get('location')).toBe(
      'http://localhost/login?next=%2Fbinders%2Fnew',
    );
    expect(applySession).toHaveBeenLastCalledWith(response);
  });

  it('lets verified sessions through', async () => {
    getClaims.mockResolvedValue({ data: { claims: { sub: 'user' } } });
    const response = await updateSession(
      new NextRequest('http://localhost/binders/new'),
      new Headers({ 'x-nonce': 'abc' }),
    );

    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-request-x-nonce')).toBe('abc');
    expect(applySession).toHaveBeenLastCalledWith(response);
  });
});
