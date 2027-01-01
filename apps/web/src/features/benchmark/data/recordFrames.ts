import type { FrameRecorder } from '../types/benchmark';

export const recordFrames = (): FrameRecorder => {
  const intervals: number[] = [];
  let previous: number | null = null;
  let frame = 0;
  const tick = (time: number) => {
    if (previous !== null) intervals.push(time - previous);
    previous = time;
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  return {
    stop: () => {
      cancelAnimationFrame(frame);
      return intervals;
    },
  };
};
