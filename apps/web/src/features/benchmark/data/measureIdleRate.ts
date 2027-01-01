import type { BenchmarkStage } from '../types/benchmark';
import { summarizeFrames } from './summarizeFrames';

const IDLE_MS = 2000;

// With nothing moving, this is the most frames the browser hands out.
export const measureIdleRate = async ({
  recordFrames,
  wait,
}: Pick<BenchmarkStage, 'recordFrames' | 'wait'>): Promise<number> => {
  const recorder = recordFrames();
  await wait(IDLE_MS);
  return summarizeFrames(recorder.stop()).fps;
};
