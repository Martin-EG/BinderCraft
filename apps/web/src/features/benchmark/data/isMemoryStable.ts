import type { MemorySample } from '../types/benchmark';

// One pass of the whole binder warms the caches; later passes must not add to it.
const GROWTH_ALLOWED = 1.05;

export const isMemoryStable = (samples: readonly MemorySample[]): boolean | null => {
  const [first, ...later] = samples;
  if (!first || later.length === 0) return null;
  return later.every(
    ({ buffers, textureMegabytes, textures }) =>
      textures <= first.textures * GROWTH_ALLOWED &&
      buffers <= first.buffers * GROWTH_ALLOWED &&
      textureMegabytes <= first.textureMegabytes * GROWTH_ALLOWED,
  );
};
