import { describe, expect, it } from 'vitest';

import { getSessionRedirect } from './getSessionRedirect';

describe('getSessionRedirect', () => {
  it.each([
    ['/binders/1', '?a=1', false, '/login?next=%2Fbinders%2F1%3Fa%3D1'],
    ['/reset-password', '', false, '/login?next=%2Freset-password'],
    ['/', '?ref=video', false, null],
    ['/', '', true, '/binders'],
    ['/binders', '', false, '/login?next=%2Fbinders'],
    ['/binders', '', true, null],
    ['/privacy', '', true, null],
    ['/login', '', false, null],
    ['/login', '', true, '/binders'],
    ['/signup', '', true, '/binders'],
    ['/reset-password', '', true, null],
  ])('%s%s with session %s goes to %s', (pathname, search, isSignedIn, expected) => {
    expect(getSessionRedirect({ pathname, search }, isSignedIn)).toBe(expected);
  });
});
