import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { limitSharedRequest } from './limitSharedRequest';

const from = (address: string) => new Headers({ 'x-real-ip': address });
const repeat = (times: number, pathname: string, headers: Headers) =>
  Array.from({ length: times }, () => limitSharedRequest(pathname, headers));

beforeEach(() => vi.useFakeTimers({ now: 0 }));
afterEach(() => vi.useRealTimers());

describe('limitSharedRequest', () => {
  it('refuses the 61st view from one address within a minute', async () => {
    const headers = from('10.0.0.1');
    const allowed = repeat(60, '/api/shared-binder', headers);
    const refused = limitSharedRequest('/api/shared-binder', headers);

    expect(allowed.every((response) => response === null)).toBe(true);
    expect(refused?.status).toBe(429);
    expect(refused?.headers.get('retry-after')).toBe('60');
    expect(refused?.headers.get('cache-control')).toBe('no-store');
    expect(await refused?.json()).toEqual({
      error: 'Too many requests. Wait a moment and try again.',
    });
  });

  it('allows many more pictures than views, whatever the picture', () => {
    const headers = from('10.0.0.2');
    const allowed = repeat(1200, '/api/shared-preview/binder/a', headers);

    expect(allowed.every((response) => response === null)).toBe(true);
    expect(limitSharedRequest('/api/shared-preview/other/b', headers)?.status).toBe(429);
    expect(limitSharedRequest('/api/shared-binder', headers)).toBeNull();
  });

  it('leaves other paths and unknown addresses alone', () => {
    const views = repeat(200, '/share', from('10.0.0.3'));
    const unknown = repeat(200, '/api/shared-binder', new Headers());

    expect([...views, ...unknown].every((response) => response === null)).toBe(true);
  });
});
