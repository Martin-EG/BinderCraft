import { describe, expect, it, vi } from 'vitest';

import type { BenchmarkStage } from '../types/benchmark';
import { runBenchmark } from './runBenchmark';

const memory = { buffers: 1, heapMegabytes: null, textureMegabytes: 1, textures: 1 };

const createStage = (changes: Partial<BenchmarkStage> = {}): BenchmarkStage => ({
  flatPages: 4,
  flatTurnMs: 200,
  spreads: 3,
  hasFailed: () => false,
  isDisturbed: () => false,
  nextFrame: async () => undefined,
  readMemory: () => memory,
  recordFrames: () => ({ stop: () => [20, 20] }),
  showFlatPage: vi.fn(),
  showSpatial: vi.fn(),
  showSpread: vi.fn(),
  wait: async () => undefined,
  ...changes,
});

describe('runBenchmark', () => {
  it('turns every page forward and back in both views', async () => {
    const stage = createStage();
    const onStep = vi.fn();

    const results = await runBenchmark(stage, 2, onStep);

    expect(vi.mocked(stage.showFlatPage).mock.calls.flat()).toEqual([
      1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0,
    ]);
    expect(vi.mocked(stage.showSpatial).mock.calls.flat()).toEqual([2, 1.5]);
    expect(results.flat).toMatchObject({ turns: 12, memory: [memory, memory] });
    expect(results.spatial).toMatchObject({ pixelRatio: 2, turns: 8 });
    expect(results.reduced).toMatchObject({ pixelRatio: 1.5, turns: 4 });
    expect(results.spatial?.frames.fps).toBe(50);
    expect(results.isInterrupted).toBe(false);
    expect(results.idleFps).toBe(50);
    expect(onStep).toHaveBeenLastCalledWith({ cycle: 1, phase: 'reduced' });
  });

  it('records each turn only while it moves', async () => {
    const calls: string[] = [];
    const stage = createStage({
      flatPages: 2,
      spreads: 1,
      recordFrames: () => {
        calls.push('record');
        return { stop: () => (calls.push('stop'), []) };
      },
      nextFrame: async () => void calls.push('frame'),
      showFlatPage: () => void calls.push('show'),
      wait: async (milliseconds) => void calls.push(`wait ${milliseconds}`),
    });

    await runBenchmark(stage, 1, vi.fn());

    expect(calls.slice(3, 10)).toEqual([
      'record',
      'frame',
      'show',
      'wait 200',
      'frame',
      'stop',
      'wait 200',
    ]);
  });

  it('summarizes each pass on its own, so a slowdown shows', async () => {
    let turns = 0;
    const stage = createStage({
      flatPages: 2,
      recordFrames: () => {
        const interval = (turns += 1) > 3 ? 40 : 20;
        return { stop: () => [interval] };
      },
    });

    const { flat } = await runBenchmark(stage, 2, vi.fn());

    expect(flat.passes.map(({ fps }) => fps)).toEqual([50, 25]);
    expect(flat.frames.frames).toBe(4);
  });

  it('marks a run that left the screen', async () => {
    const results = await runBenchmark(
      createStage({ isDisturbed: () => true }),
      1,
      vi.fn(),
    );

    expect(results.isInterrupted).toBe(true);
  });

  it('keeps no 3D result when the 3D view fails', async () => {
    const stage = createStage({ hasFailed: () => true });

    const results = await runBenchmark(stage, 1, vi.fn());

    expect(results.spatial).toBeNull();
    expect(results.reduced).toBeNull();
    expect(stage.showSpread).not.toHaveBeenCalled();
  });

  it('drops the 3D result when the view is lost during the run', async () => {
    let checks = 0;
    const stage = createStage({ hasFailed: () => (checks += 1) > 1 });

    await expect(runBenchmark(stage, 1, vi.fn())).resolves.toMatchObject({
      spatial: null,
    });
  });
});
