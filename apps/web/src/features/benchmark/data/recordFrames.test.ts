import { afterEach, describe, expect, it, vi } from 'vitest';

import { recordFrames } from './recordFrames';

afterEach(() => vi.unstubAllGlobals());

describe('recordFrames', () => {
  it('collects the time between frames until it is stopped', () => {
    let next: FrameRequestCallback = () => undefined;
    const cancel = vi.fn();
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      next = callback;
      return 7;
    });
    vi.stubGlobal('cancelAnimationFrame', cancel);

    const recorder = recordFrames();
    next(100);
    next(116);
    next(150);

    expect(recorder.stop()).toEqual([16, 34]);
    expect(cancel).toHaveBeenCalledWith(7);
  });
});
