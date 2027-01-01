import { describe, expect, it } from 'vitest';

import { summarizeFrames } from './summarizeFrames';

describe('summarizeFrames', () => {
  it('reports the average rate and the slow frames', () => {
    const intervals = [...Array<number>(19).fill(20), 120];

    expect(summarizeFrames(intervals)).toEqual({
      fps: 40,
      frames: 20,
      medianMs: 20,
      p95Ms: 120,
      worstMs: 120,
    });
  });

  it('reports zero without frames', () => {
    expect(summarizeFrames([])).toEqual({
      fps: 0,
      frames: 0,
      medianMs: 0,
      p95Ms: 0,
      worstMs: 0,
    });
  });
});
