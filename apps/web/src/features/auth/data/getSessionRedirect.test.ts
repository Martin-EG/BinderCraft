import { describe, expect, it } from 'vitest';

import { getSessionRedirect } from './getSessionRedirect';

describe('getSessionRedirect', () => {
  it.each([
    ['/binders/1', '?a=1', false, '/login?next=%2Fbinders%2F1%3Fa%3D1'],
    ['/reset-password', '', false, '/login?next=%2Freset-password'],
    ['/', '?ref=video', false, '/beta?ref=video'],
    ['/beta', '', false, null],
    ['/beta', '', true, null],
    ['/login', '', false, null],
    ['/login', '', true, '/'],
    ['/signup', '', true, '/'],
    ['/reset-password', '', true, null],
    ['/', '', true, null],
  ])('%s%s with session %s goes to %s', (pathname, search, isSignedIn, expected) => {
    expect(getSessionRedirect({ pathname, search }, isSignedIn)).toBe(expected);
  });
});
