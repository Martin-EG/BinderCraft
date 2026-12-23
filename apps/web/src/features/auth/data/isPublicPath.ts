const publicPaths = [
  '/login',
  '/signup',
  '/forgot-password',
  '/auth/callback',
  '/share',
  '/api/shared-binder',
];

export const isPublicPath = (pathname: string): boolean => publicPaths.includes(pathname);
