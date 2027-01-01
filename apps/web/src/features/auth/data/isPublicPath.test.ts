import { describe, expect, it } from 'vitest';

import { isPublicPath } from './isPublicPath';

describe('isPublicPath', () => {
  it.each([
    '/login',
    '/signup',
    '/forgot-password',
    '/auth/callback',
    '/share',
    '/privacy',
    '/terms',
    '/support',
    '/api/report-shared-binder',
    '/api/shared-binder',
    '/api/shared-preview/binder/asset',
    '/api/waitlist',
    '/performance',
    '/',
    '/privacy',
  ])('opens %s to visitors', (pathname) => expect(isPublicPath(pathname)).toBe(true));

  it.each([
    '/binders',
    '/binders/new',
    '/reset-password',
    '/login/other',
    '/share/other',
    '/api/other',
  ])('protects %s', (pathname) => expect(isPublicPath(pathname)).toBe(false));
});
