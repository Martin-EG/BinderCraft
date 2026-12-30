import { isPublicPath } from './isPublicPath';

interface RequestedLocation {
  readonly pathname: string;
  readonly search: string;
}

const visitorPaths = ['/', '/login', '/signup'];

export const getSessionRedirect = (
  { pathname, search }: RequestedLocation,
  isSignedIn: boolean,
): string | null => {
  if (isSignedIn) return visitorPaths.includes(pathname) ? '/binders' : null;
  if (isPublicPath(pathname)) return null;
  return `/login?${new URLSearchParams({ next: `${pathname}${search}` })}`;
};
