import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getLeafDepths } from '@bindercraft/geometry';

import { LeafFaceContext, useLeafFace } from './useLeafFace';

const surface = {
  depths: getLeafDepths({ protector: null }),
  faceSize: { width: 1, height: 1 },
  getProgress: () => 0,
  maxBend: 0.5,
  side: 'front' as const,
};

describe('useLeafFace', () => {
  it('reads the surrounding leaf', () => {
    const { result } = renderHook(() => useLeafFace(), {
      wrapper: ({ children }) => (
        <LeafFaceContext value={surface}>{children}</LeafFaceContext>
      ),
    });

    expect(result.current).toBe(surface);
  });

  it('explains missing context', () => {
    expect(() => renderHook(() => useLeafFace())).toThrow('requires a leaf');
  });
});
