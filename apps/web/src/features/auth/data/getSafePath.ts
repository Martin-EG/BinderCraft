const LOCAL_ORIGIN = 'http://local.invalid';

export const getSafePath = (path: string | null | undefined): string => {
  if (!path?.startsWith('/') || !URL.canParse(path, LOCAL_ORIGIN)) return '/binders';
  const { hash, origin, pathname, search } = new URL(path, LOCAL_ORIGIN);
  const isLocal = origin === LOCAL_ORIGIN && !pathname.startsWith('//');
  return isLocal ? `${pathname}${search}${hash}` : '/binders';
};
