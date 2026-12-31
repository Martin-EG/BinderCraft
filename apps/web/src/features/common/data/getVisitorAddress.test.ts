import { describe, expect, it } from 'vitest';

import { getVisitorAddress } from './getVisitorAddress';

const read = (headers: Record<string, string>) => getVisitorAddress(new Headers(headers));

describe('getVisitorAddress', () => {
  it('prefers the address that the host names', () => {
    expect(read({ 'x-forwarded-for': '10.0.0.2', 'x-real-ip': '10.0.0.1' })).toBe(
      '10.0.0.1',
    );
  });

  it('reads the first forwarded address', () => {
    expect(read({ 'x-forwarded-for': ' 10.0.0.2 , 10.0.0.3' })).toBe('10.0.0.2');
  });

  it('knows no address without these headers', () => {
    expect(read({})).toBeNull();
    expect(read({ 'x-forwarded-for': '' })).toBeNull();
  });
});
