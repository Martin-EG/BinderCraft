import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};
const readToken = (): string => window.location.hash.slice(1);
const readServerToken = (): null => null;

export const useShareToken = (): string | null =>
  useSyncExternalStore<string | null>(subscribe, readToken, readServerToken);
