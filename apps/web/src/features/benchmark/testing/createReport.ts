import type { BenchmarkReport, PhaseResult } from '../types/benchmark';

const sample = { buffers: 10, heapMegabytes: 20, textureMegabytes: 30, textures: 40 };

export const createPhase = (fps: number, textures = [40, 40]): PhaseResult => ({
  frames: { fps, frames: 100, medianMs: 16, p95Ms: 20, worstMs: 60 },
  memory: textures.map((count) => ({ ...sample, textures: count })),
  passes: [],
  pixelRatio: 2,
  turns: 80,
});

export const createReport = (
  changes: Partial<BenchmarkReport> = {},
): BenchmarkReport => ({
  cards: 360,
  device: {
    gpu: 'Test GPU',
    isMotionReduced: false,
    memoryGigabytes: 4,
    model: 'Phone',
    pixelRatio: 3,
    userAgent: 'Test',
    viewport: '390x800',
  },
  flat: createPhase(60),
  idleFps: 60,
  isInterrupted: false,
  leaves: 20,
  reduced: createPhase(45),
  spatial: createPhase(25),
  ...changes,
});
