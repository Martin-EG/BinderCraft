import type { Messages } from '@i18n/types/messages';

import type { BenchmarkPhase, BenchmarkReport } from '../types/benchmark';
import { isMemoryStable } from './isMemoryStable';

const TARGET_FPS = 30;

export const describeResults = (messages: Messages, report: BenchmarkReport) => {
  const { benchmark } = messages;
  const phases: readonly BenchmarkPhase[] = ['flat', 'spatial', 'reduced'];
  const rates = phases.map((phase) => {
    const result = report[phase];
    if (!result) return benchmark.lost(benchmark.phases[phase]);
    const { fps, p95Ms } = result.frames;
    const verdict = fps >= TARGET_FPS ? benchmark.passes : benchmark.below;
    return `${benchmark.phases[phase]}: ${fps} FPS, p95 ${p95Ms} ms. ${verdict}`;
  });
  const isStable = report.spatial && isMemoryStable(report.spatial.memory);
  const verdicts = { true: benchmark.memoryStable, false: benchmark.memoryGrew };
  const memory =
    typeof isStable === 'boolean' ? verdicts[`${isStable}`] : benchmark.memoryUnknown;
  const interruption = report.isInterrupted ? [benchmark.interrupted] : [];

  const motion = report.device.isMotionReduced ? [benchmark.reducedMotion] : [];

  const idle = benchmark.idleRate(report.idleFps);

  return [idle, ...rates, memory, ...interruption, ...motion];
};
