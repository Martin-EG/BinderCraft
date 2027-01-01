import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildBinder } from '@bindercraft/domain/testing';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { createBenchmarkStage } from './createBenchmarkStage';

const usage = { buffers: 1, textureMegabytes: 2, textures: 3 };
const store = () => useWorkspaceStore.getState();

const createStage = (isPhone = false, signal = new AbortController().signal) => {
  const setPixelRatio = vi.fn();
  store().open(buildBinder(), { isReadOnly: true });
  const stage = createBenchmarkStage({
    isDisturbed: () => false,
    isPhone,
    leafCount: 2,
    setPixelRatio,
    signal,
    tracker: { read: () => usage, restore: vi.fn() },
  });
  return { setPixelRatio, stage };
};

afterEach(() => {
  store().close();
  vi.useRealTimers();
});

describe('createBenchmarkStage', () => {
  it('browses spreads on a wide screen', () => {
    const { stage } = createStage();

    expect(stage).toMatchObject({ flatPages: 3, flatTurnMs: 0, spreads: 3 });
    stage.showFlatPage(1);
    expect(store().spreadIndex).toBe(1);
    stage.showSpread(0);
    expect(store().spreadIndex).toBe(0);
  });

  it('browses single pages on a phone', () => {
    const { stage } = createStage(true);

    expect(stage).toMatchObject({ flatPages: 4, flatTurnMs: 200 });
    stage.showFlatPage(2);
    expect(store()).toMatchObject({ side: 'right', spreadIndex: 1 });
  });

  it('opens the 3D view at the first spread with the asked quality', () => {
    const { setPixelRatio, stage } = createStage();
    stage.showSpread(2);

    stage.showSpatial(1.5);

    expect(setPixelRatio).toHaveBeenCalledWith(1.5);
    expect(store()).toMatchObject({ spreadIndex: 0, view: 'spatial' });
    expect(stage.hasFailed()).toBe(false);
  });

  it('reads graphics memory and, where offered, the heap', () => {
    const { stage } = createStage();
    expect(stage.readMemory()).toEqual({ ...usage, heapMegabytes: null });

    Object.defineProperty(performance, 'memory', {
      configurable: true,
      value: { usedJSHeapSize: 3 * 1_048_576 },
    });
    expect(stage.readMemory().heapMegabytes).toBe(3);
    Reflect.deleteProperty(performance, 'memory');
  });

  it('resolves on the next frame', async () => {
    await expect(createStage().stage.nextFrame()).resolves.toBeUndefined();
  });

  it('waits, and stops waiting when the run is cancelled', async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const { stage } = createStage(false, controller.signal);

    const finished = stage.wait(100);
    await vi.advanceTimersByTimeAsync(100);
    await expect(finished).resolves.toBeUndefined();

    const cancelled = expect(stage.wait(100)).rejects.toThrow('abort');
    controller.abort();
    await cancelled;
    await expect(stage.wait(1)).rejects.toThrow('abort');
  });
});
