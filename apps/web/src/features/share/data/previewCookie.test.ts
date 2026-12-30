import { afterEach, describe, expect, it, vi } from 'vitest';

import { testToken } from '../testing/sharedFixture';
import { createPreviewCookie, parsePreviewCookie } from './previewCookie';

const access = { ownerId: '6f1c2f0e-3b8e-4a55-9d53-0d8f2f6f7a10', token: testToken };

afterEach(() => vi.unstubAllEnvs());

describe('preview cookie', () => {
  it('stays with the pictures of one binder and out of reach of scripts', () => {
    vi.stubEnv('NODE_ENV', 'production');

    expect(createPreviewCookie('binder', access)).toMatchObject({
      httpOnly: true,
      path: '/api/shared-preview/binder',
      sameSite: 'strict',
      secure: true,
    });
  });

  it('does not expire while a page waits in the background', () => {
    const cookie = createPreviewCookie('binder', access);

    expect(cookie).not.toHaveProperty('maxAge');
    expect(cookie).not.toHaveProperty('expires');
  });

  it('works without encryption only outside production', () => {
    expect(createPreviewCookie('binder', access).secure).toBe(false);
  });

  it('returns what was stored', () => {
    expect(parsePreviewCookie(createPreviewCookie('binder', access).value)).toEqual(
      access,
    );
  });

  it.each([undefined, '', testToken, `${testToken}.../other`, `short.${access.ownerId}`])(
    'refuses %s',
    (value) => expect(parsePreviewCookie(value)).toBeNull(),
  );
});
