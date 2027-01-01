import { describe, expect, it, vi } from 'vitest';

import { measureIdleRate } from './measureIdleRate';

describe('measureIdleRate', () => {
  it('reports the rate of two still seconds', async () => {
    const wait = vi.fn(async () => undefined);

    const rate = await measureIdleRate({
      recordFrames: () => ({ stop: () => [33, 33, 34] }),
      wait,
    });

    expect(rate).toBe(30);
    expect(wait).toHaveBeenCalledWith(2000);
  });
});
