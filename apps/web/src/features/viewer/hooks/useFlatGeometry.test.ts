import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useFlatGeometry } from './useFlatGeometry';

const createInput = (width: number) => ({
  faceHeight: 100,
  offset: 0,
  rect: { x: 0, y: 0, width, height: 50 },
});

describe('useFlatGeometry', () => {
  it('rebuilds only for different values', () => {
    const { rerender, result } = renderHook(
      (width) => useFlatGeometry(createInput(width)),
      {
        initialProps: 20,
      },
    );
    const geometry = result.current;
    const dispose = vi.spyOn(geometry, 'dispose');
    rerender(20);
    expect(result.current).toBe(geometry);

    rerender(30);
    expect(result.current).not.toBe(geometry);
    expect(dispose).toHaveBeenCalledOnce();
  });
});
