import type { FrameSummary } from '../types/benchmark';

const round = (value: number): number => Math.round(value * 10) / 10;

export const summarizeFrames = (intervals: readonly number[]): FrameSummary => {
  const sorted = [...intervals].sort((first, second) => first - second);
  const total = sorted.reduce((sum, interval) => sum + interval, 0);
  const at = (share: number) =>
    sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] ?? 0;

  return {
    fps: total > 0 ? round((sorted.length * 1000) / total) : 0,
    frames: sorted.length,
    medianMs: round(at(0.5)),
    p95Ms: round(at(0.95)),
    worstMs: round(sorted.at(-1) ?? 0),
  };
};
