import type { RateLimiter } from '../types/requestLimit';

interface Window {
  count: number;
  readonly endsAt: number;
}

const SECOND = 1000;

export const createRateLimiter = (maxWindows = 10_000): RateLimiter => {
  const windows = new Map<string, Window>();

  const makeRoom = (now: number) => {
    for (const [key, { endsAt }] of windows) {
      if (endsAt <= now) windows.delete(key);
    }
    const oldest = windows.keys().next().value;
    if (windows.size >= maxWindows && oldest !== undefined) windows.delete(oldest);
  };

  return {
    take: (address, { maxRequests, scope, windowMs }) => {
      const now = Date.now();
      const key = `${scope} ${address}`;
      const current = windows.get(key);
      if (!current || current.endsAt <= now) {
        windows.delete(key);
        if (windows.size >= maxWindows) makeRoom(now);
        windows.set(key, { count: 1, endsAt: now + windowMs });
        return null;
      }
      if (current.count >= maxRequests) return Math.ceil((current.endsAt - now) / SECOND);
      current.count += 1;
      return null;
    },
  };
};
