import { renderHook } from '@testing-library/react';
import { SRGBColorSpace } from 'three';
import { describe, expect, it, vi } from 'vitest';

import { useCanvasTexture } from './useCanvasTexture';

describe('useCanvasTexture', () => {
  it('reuses the texture and releases it when replaced', () => {
    const initialProps = document.createElement('canvas');
    const { rerender, result } = renderHook((canvas) => useCanvasTexture(canvas), {
      initialProps,
    });
    const texture = result.current;
    const dispose = vi.spyOn(texture, 'dispose');
    rerender(initialProps);
    expect(result.current).toBe(texture);
    expect(texture.colorSpace).toBe(SRGBColorSpace);

    rerender(document.createElement('canvas'));
    expect(dispose).toHaveBeenCalledOnce();
  });
});
