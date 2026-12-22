import { afterEach, describe, expect, it, vi } from 'vitest';

import { isWebGlAvailable } from './isWebGlAvailable';

const mockContext = () => vi.spyOn(HTMLCanvasElement.prototype, 'getContext');

afterEach(() => vi.restoreAllMocks());

describe('isWebGlAvailable', () => {
  it('releases its test context', () => {
    const loseContext = vi.fn();
    mockContext().mockReturnValue({
      getExtension: () => ({ loseContext }),
    } as unknown as RenderingContext);

    expect(isWebGlAvailable()).toBe(true);
    expect(loseContext).toHaveBeenCalledOnce();
  });

  it('handles missing and blocked support', () => {
    mockContext().mockReturnValueOnce(null);
    expect(isWebGlAvailable()).toBe(false);

    mockContext().mockImplementationOnce(() => {
      throw new Error('Blocked');
    });
    expect(isWebGlAvailable()).toBe(false);
  });
});
