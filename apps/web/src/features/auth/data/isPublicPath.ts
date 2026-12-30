const publicPaths = [
  '/login',
  '/signup',
  '/forgot-password',
  '/auth/callback',
  '/share',
  '/api/report-shared-binder',
  '/api/shared-binder',
  '/api/waitlist',
  '/beta',
  '/beta/privacy',
];

export const isPublicPath = (pathname: string): boolean => publicPaths.includes(pathname);
