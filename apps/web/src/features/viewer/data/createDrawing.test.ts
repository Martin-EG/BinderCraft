import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDrawing } from './createDrawing';

afterEach(() => vi.restoreAllMocks());

describe('createDrawing', () => {
  it('creates whole pixels', () => {
    const { canvas } = createDrawing(20.4, 10.6);

    expect([canvas.width, canvas.height]).toEqual([20, 11]);
  });

  it('reports a missing canvas', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    expect(() => createDrawing(1, 1)).toThrow('unavailable');
  });
});
