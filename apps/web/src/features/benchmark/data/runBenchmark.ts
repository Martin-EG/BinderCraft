import type {
  BenchmarkPhase,
  BenchmarkResults,
  BenchmarkStage,
  BenchmarkStep,
  FrameSummary,
  MemorySample,
  PhaseResult,
} from '../types/benchmark';
import { measureIdleRate } from './measureIdleRate';
import { summarizeFrames } from './summarizeFrames';

interface PhaseInput {
  readonly cycles: number;
  readonly pages: number;
  readonly phase: BenchmarkPhase;
  readonly pixelRatio: number | null;
  readonly show: (index: number) => void;
  // A turn is recorded only while it moves, so idle frames do not raise the rate.
  readonly turnMs: number;
  readonly restMs: number;
}

export const PIXEL_RATIOS = { full: 2, reduced: 1.5 };
const SCENE_LOAD_MS = 4000;
const SETTLE_MS = 2000;

export const runBenchmark = async (
  stage: BenchmarkStage,
  cycles: number,
  onStep: (step: BenchmarkStep) => void,
): Promise<BenchmarkResults> => {
  let isInterrupted = false;

  const runPhase = async (input: PhaseInput): Promise<PhaseResult> => {
    const intervals: number[] = [];
    const passes: FrameSummary[] = [];
    const memory: MemorySample[] = [];
    const forward = Array.from({ length: input.pages - 1 }, (_, index) => index + 1);
    const backward = forward.map((index) => input.pages - 1 - index);
    let turns = 0;

    for (let cycle = 1; cycle <= input.cycles; cycle += 1) {
      onStep({ cycle, phase: input.phase });
      const passStart = intervals.length;
      for (const index of [...forward, ...backward]) {
        const recorder = stage.recordFrames();
        // The first interval starts on a frame, so it holds the cost of the change.
        await stage.nextFrame();
        input.show(index);
        await stage.wait(input.turnMs);
        // A stalled turn ends on the next frame, which must still be counted.
        await stage.nextFrame();
        intervals.push(...recorder.stop());
        await stage.wait(input.restMs);
        isInterrupted ||= stage.isDisturbed();
        turns += 1;
      }
      await stage.wait(SETTLE_MS);
      memory.push(stage.readMemory());
      passes.push(summarizeFrames(intervals.slice(passStart)));
    }
    return {
      frames: summarizeFrames(intervals),
      memory,
      passes,
      pixelRatio: input.pixelRatio,
      turns,
    };
  };

  const runSpatial = async (
    phase: BenchmarkPhase,
    pixelRatio: number,
    passes: number,
  ): Promise<PhaseResult | null> => {
    stage.showSpatial(pixelRatio);
    await stage.wait(SCENE_LOAD_MS);
    if (stage.hasFailed()) return null;
    const result = await runPhase({
      cycles: passes,
      pages: stage.spreads,
      phase,
      pixelRatio,
      show: stage.showSpread,
      turnMs: 900,
      restMs: 500,
    });
    return stage.hasFailed() ? null : result;
  };

  const idleFps = await measureIdleRate(stage);
  const flat = await runPhase({
    cycles,
    pages: stage.flatPages,
    phase: 'flat',
    pixelRatio: null,
    show: stage.showFlatPage,
    turnMs: stage.flatTurnMs,
    restMs: 200,
  });
  const spatial = await runSpatial('spatial', PIXEL_RATIOS.full, cycles);
  const reduced = await runSpatial('reduced', PIXEL_RATIOS.reduced, 1);

  return { flat, idleFps, isInterrupted, reduced, spatial };
};
