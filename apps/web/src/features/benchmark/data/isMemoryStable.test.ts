import { describe, expect, it } from 'vitest';

import { isMemoryStable } from './isMemoryStable';

const sample = (textures: number) => ({
  buffers: 100,
  heapMegabytes: null,
  textureMegabytes: 50,
  textures,
});

describe('isMemoryStable', () => {
  it('allows the same use after more passes', () => {
    expect(isMemoryStable([sample(100), sample(102), sample(100)])).toBe(true);
  });

  it('refuses growth', () => {
    expect(isMemoryStable([sample(100), sample(130)])).toBe(false);
  });

  it('cannot tell from one pass', () => {
    expect(isMemoryStable([sample(100)])).toBeNull();
    expect(isMemoryStable([])).toBeNull();
  });

  it('cannot tell when nothing was counted', () => {
    expect(isMemoryStable([sample(0), sample(0)])).toBeNull();
  });
});
