const publicPaths = [
  '/',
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
  '/api/waitlist',
  '/privacy',
];
const PREVIEWS = '/api/shared-preview/';

export const isPublicPath = (pathname: string): boolean =>
  publicPaths.includes(pathname) || pathname.startsWith(PREVIEWS);
