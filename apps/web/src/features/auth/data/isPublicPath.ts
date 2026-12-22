const publicPaths = ['/login', '/signup', '/forgot-password', '/auth/callback'];

export const isPublicPath = (pathname: string): boolean => publicPaths.includes(pathname);
