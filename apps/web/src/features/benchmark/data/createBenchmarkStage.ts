import { theme } from '@bindercraft/shared/design';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import type { BenchmarkStage, GpuTracker } from '../types/benchmark';
import { recordFrames } from './recordFrames';

interface StageInput {
  readonly isDisturbed: () => boolean;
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
  isDisturbed,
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
    // Only the phone layout slides its pages; a wider one draws the change at once.
    flatTurnMs: isPhone ? parseFloat(theme.motion.duration.regular) : 0,
    isDisturbed,
    nextFrame: () => new Promise((resolve) => requestAnimationFrame(() => resolve())),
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
