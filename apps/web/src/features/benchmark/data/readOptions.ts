import type { BenchmarkOptions } from '../types/benchmark';

const MAX_LEAVES = 20;
const MAX_CYCLES = 10;
const DEFAULT_CYCLES = 3;

const toCount = (value: unknown, fallback: number, max: number): number => {
  const count = Number(value);
  return Number.isInteger(count) && count >= 1 && count <= max ? count : fallback;
};

export const readOptions = (
  parameters: Readonly<Record<string, unknown>>,
): BenchmarkOptions => ({
  cycles: toCount(parameters.cycles, DEFAULT_CYCLES, MAX_CYCLES),
  leafCount: toCount(parameters.leaves, MAX_LEAVES, MAX_LEAVES),
});
