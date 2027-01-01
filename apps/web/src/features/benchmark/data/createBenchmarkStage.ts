import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import type { BenchmarkStage, GpuTracker } from '../types/benchmark';
import { recordFrames } from './recordFrames';

interface StageInput {
  readonly isHidden: () => boolean;
  readonly isPhone: boolean;
  readonly leafCount: number;
  readonly setPixelRatio: (pixelRatio: number) => void;
  readonly signal: AbortSignal;
  readonly tracker: GpuTracker;
}

interface HeapHints {
  readonly memory?: { readonly usedJSHeapSize: number };
}

const readHeap = (): number | null => {
  const used = (performance as Performance & HeapHints).memory?.usedJSHeapSize;
  return used === undefined ? null : Math.round(used / 1_048_576);
};

export const createBenchmarkStage = ({
  isHidden,
  isPhone,
  leafCount,
  setPixelRatio,
  signal,
  tracker,
}: StageInput): BenchmarkStage => {
  const store = () => useWorkspaceStore.getState();

  return {
    // A phone shows one page at a time in the flat view.
    flatPages: isPhone ? leafCount * 2 : leafCount + 1,
    spreads: leafCount + 1,
    hasFailed: () => store().hasViewFailed,
    isHidden,
    readMemory: () => ({ ...tracker.read(), heapMegabytes: readHeap() }),
    recordFrames,
    showFlatPage: (index) =>
      isPhone ? store().goToPage(index) : store().goToSpread(index),
    showSpatial: (pixelRatio) => {
      setPixelRatio(pixelRatio);
      store().goToSpread(0);
      store().setView('spatial');
    },
    showSpread: (index) => store().goToSpread(index),
    wait: (milliseconds) =>
      new Promise((resolve, reject) => {
        if (signal.aborted) return reject(signal.reason);
        const timer = setTimeout(resolve, milliseconds);
        signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer);
            reject(signal.reason);
          },
          { once: true },
        );
      }),
  };
};
