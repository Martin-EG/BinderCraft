import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createRateLimiter } from './createRateLimiter';

const rule = { maxRequests: 2, scope: 'views', windowMs: 60_000 };

beforeEach(() => vi.useFakeTimers({ now: 0 }));
afterEach(() => vi.useRealTimers());

describe('createRateLimiter', () => {
  it('asks to wait for the rest of the window after the last allowed request', () => {
    const { take } = createRateLimiter();

    expect([take('a', rule), take('a', rule)]).toEqual([null, null]);
    vi.advanceTimersByTime(20_500);
    expect(take('a', rule)).toBe(40);
  });

  it('allows requests again in the next window', () => {
    const { take } = createRateLimiter();
    take('a', rule);
    take('a', rule);
    vi.advanceTimersByTime(60_000);

    expect(take('a', rule)).toBeNull();
  });

  it('counts each address and scope on its own', () => {
    const { take } = createRateLimiter();
    take('a', rule);
    take('a', rule);

    expect(take('b', rule)).toBeNull();
    expect(take('a', { ...rule, scope: 'pictures' })).toBeNull();
    expect(take('a', rule)).toBe(60);
  });

  it('forgets the oldest address when it is full', () => {
    const { take } = createRateLimiter(2);
    take('a', rule);
    take('a', rule);
    take('b', rule);
    take('b', rule);
    take('c', rule);

    expect(take('b', rule)).toBe(60);
    expect(take('a', rule)).toBeNull();
  });

  it('forgets finished windows before running ones', () => {
    const { take } = createRateLimiter(2);
    take('a', rule);
    vi.advanceTimersByTime(30_000);
    take('b', rule);
    take('b', rule);
    take('a', rule);
    vi.advanceTimersByTime(30_000);
    take('c', rule);

    expect(take('b', rule)).toBe(30);
  });
});
