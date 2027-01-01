import { useEffect, useState } from 'react';

import { useIsBelow } from '@bindercraft/shared/design';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';

import { createBenchmarkStage } from '../data/createBenchmarkStage';
import { readDevice } from '../data/readDevice';
import { PIXEL_RATIOS, runBenchmark } from '../data/runBenchmark';
import type { GraphicsPrototype } from '../data/trackGpuResources';
import { trackGpuResources } from '../data/trackGpuResources';
import type {
  BenchmarkFixture,
  BenchmarkReport,
  BenchmarkStep,
} from '../types/benchmark';

const getGraphics = (): GraphicsPrototype =>
  (globalThis.WebGL2RenderingContext?.prototype ?? {}) as unknown as GraphicsPrototype;

export const useBenchmarkRun = ({ binder, cards }: BenchmarkFixture, cycles: number) => {
  const isBelowTablet = useIsBelow('tablet');
  // Rotating must not restart the run, so the layout of its start is kept.
  const [isPhone] = useState(isBelowTablet);
  const [pixelRatio, setPixelRatio] = useState(PIXEL_RATIOS.full);
  const [step, setStep] = useState<BenchmarkStep | null>(null);
  const [report, setReport] = useState<BenchmarkReport | null>(null);
  const isOpen = useWorkspaceStore(
    ({ isReadOnly, session }) => isReadOnly && session?.history.present.id === binder.id,
  );

  useEffect(() => {
    useWorkspaceStore.getState().open(binder, { isReadOnly: true });
    return () => useWorkspaceStore.getState().close();
  }, [binder]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const controller = new AbortController();
    const tracker = trackGpuResources(getGraphics());
    const startWidth = window.innerWidth;
    let wasDisturbed = document.hidden;
    const watch = () => {
      wasDisturbed ||= document.hidden || window.innerWidth !== startWidth;
    };
    document.addEventListener('visibilitychange', watch);
    window.addEventListener('resize', watch);
    const lock = navigator.wakeLock?.request('screen').catch(() => null);

    const run = async () => {
      const stage = createBenchmarkStage({
        isDisturbed: () => wasDisturbed,
        isPhone,
        leafCount: binder.leaves.length,
        setPixelRatio,
        signal: controller.signal,
        tracker,
      });
      useWorkspaceStore.getState().setView('flat');
      stage.showFlatPage(0);
      const results = await runBenchmark(stage, cycles, setStep);
      const device = await readDevice();
      setReport({
        ...results,
        cards: cards.length,
        device,
        leaves: binder.leaves.length,
      });
    };
    // Leaving the screen cancels the run, which is not a failure.
    void run().catch((error: unknown) => {
      if (!controller.signal.aborted) throw error;
    });

    return () => {
      controller.abort();
      tracker.restore();
      document.removeEventListener('visibilitychange', watch);
      window.removeEventListener('resize', watch);
      void lock?.then((sentinel) => sentinel?.release());
    };
  }, [binder, cards, cycles, isOpen, isPhone]);

  return { isOpen, pixelRatio, report, step };
};
