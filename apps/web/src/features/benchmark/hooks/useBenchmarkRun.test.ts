import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { createBenchmarkBinder } from '../data/createBenchmarkBinder';
import { runBenchmark } from '../data/runBenchmark';
import type { BenchmarkResults } from '../types/benchmark';
import { useBenchmarkRun } from './useBenchmarkRun';

vi.mock('../data/runBenchmark', () => ({
  PIXEL_RATIOS: { full: 2, reduced: 1.5 },
  runBenchmark: vi.fn(),
}));
vi.mock('../data/readDevice', () => ({ readDevice: async () => ({ model: 'Phone' }) }));

const fixture = { ...createBenchmarkBinder(1), pictures: {} };
const results = { isInterrupted: false } as BenchmarkResults;

afterEach(() => {
  vi.clearAllMocks();
  Reflect.deleteProperty(navigator, 'wakeLock');
});

describe('useBenchmarkRun', () => {
  it('runs on the opened binder and builds the report', async () => {
    const release = vi.fn();
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: async () => ({ release }) },
    });
    vi.mocked(runBenchmark).mockImplementation(async (stage, _, onStep) => {
      onStep({ cycle: 1, phase: 'flat' });
      document.dispatchEvent(new Event('visibilitychange'));
      stage.showSpatial(1.5);
      expect(stage.isDisturbed()).toBe(false);
      return results;
    });

    const { result, unmount } = renderHook(() => useBenchmarkRun(fixture, 1));

    await waitFor(() => expect(result.current.report).not.toBeNull());
    expect(result.current).toMatchObject({
      isOpen: true,
      pixelRatio: 1.5,
      step: { cycle: 1, phase: 'flat' },
      report: { cards: 18, leaves: 1, device: { model: 'Phone' } },
    });
    expect(useWorkspaceStore.getState().isReadOnly).toBe(true);
    unmount();
    expect(useWorkspaceStore.getState().session).toBeNull();
    await waitFor(() => expect(release).toHaveBeenCalled());
  });

  it('keeps going and marks the run when the phone is rotated', async () => {
    const width = window.innerWidth;
    useWorkspaceStore.getState().setView('spatial');
    let view = '';
    vi.mocked(runBenchmark).mockImplementation(async (stage) => {
      view = useWorkspaceStore.getState().view;
      window.dispatchEvent(new Event('resize'));
      expect(stage.isDisturbed()).toBe(false);
      window.innerWidth = width + 400;
      window.dispatchEvent(new Event('resize'));
      expect(stage.isDisturbed()).toBe(true);
      return results;
    });

    const { result, rerender } = renderHook(() => useBenchmarkRun(fixture, 1));
    await waitFor(() => expect(result.current.report).not.toBeNull());
    rerender();

    expect(view).toBe('flat');
    expect(runBenchmark).toHaveBeenCalledTimes(1);
    window.innerWidth = width;
  });

  it('does not restart when the layout changes', async () => {
    let onChange: () => void = () => undefined;
    let isNarrow = true;
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return isNarrow;
      },
      addEventListener: (_: string, listener: () => void) => (onChange = listener),
      removeEventListener: vi.fn(),
    }));
    vi.mocked(runBenchmark).mockImplementation(async (stage) => {
      await stage.wait(60_000);
      return results;
    });
    const { unmount } = renderHook(() => useBenchmarkRun(fixture, 1));

    await act(async () => {
      isNarrow = false;
      onChange();
    });

    expect(runBenchmark).toHaveBeenCalledTimes(1);
    unmount();
    vi.unstubAllGlobals();
  });

  it('cancels quietly when the screen is left', async () => {
    vi.mocked(runBenchmark).mockImplementation(async (stage) => {
      await stage.wait(60_000);
      return results;
    });
    const { result, unmount } = renderHook(() => useBenchmarkRun(fixture, 1));

    await act(async () => unmount());

    expect(result.current.report).toBeNull();
  });
});
