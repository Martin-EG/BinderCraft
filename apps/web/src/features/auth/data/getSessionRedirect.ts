import { isPublicPath } from './isPublicPath';

interface RequestedLocation {
  readonly pathname: string;
  readonly search: string;
}

export const getSessionRedirect = (
  { pathname, search }: RequestedLocation,
  isSignedIn: boolean,
): string | null => {
  if (isSignedIn) return ['/login', '/signup'].includes(pathname) ? '/' : null;
  if (isPublicPath(pathname)) return null;
  return `/login?${new URLSearchParams({ next: `${pathname}${search}` })}`;
};
