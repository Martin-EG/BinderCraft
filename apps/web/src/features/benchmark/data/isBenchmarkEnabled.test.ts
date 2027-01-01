import { describe, expect, it } from 'vitest';

import { isBenchmarkEnabled } from './isBenchmarkEnabled';

describe('isBenchmarkEnabled', () => {
  it('opens on previews and when asked for', () => {
    expect(isBenchmarkEnabled({ VERCEL_ENV: 'preview' })).toBe(true);
    expect(isBenchmarkEnabled({ BENCHMARK_ENABLED: '1' })).toBe(true);
  });

  it('stays closed in production and by default', () => {
    expect(isBenchmarkEnabled({ VERCEL_ENV: 'production' })).toBe(false);
    expect(isBenchmarkEnabled({})).toBe(false);
  });
});
