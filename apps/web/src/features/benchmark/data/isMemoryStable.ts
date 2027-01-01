import type { MemorySample } from '../types/benchmark';

// One pass of the whole binder warms the caches; later passes must not add to it.
const GROWTH_ALLOWED = 1.05;

export const isMemoryStable = (samples: readonly MemorySample[]): boolean | null => {
  const [first, ...later] = samples;
  // Nothing counted means nothing was watched, not that nothing grew.
  if (!first || first.textures === 0 || later.length === 0) return null;
  return later.every(
    ({ buffers, textureMegabytes, textures }) =>
      textures <= first.textures * GROWTH_ALLOWED &&
      buffers <= first.buffers * GROWTH_ALLOWED &&
      textureMegabytes <= first.textureMegabytes * GROWTH_ALLOWED,
  );
};
