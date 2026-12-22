import type { RootState } from '@react-three/fiber';
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createFiberState } from '../testing/fiberStub';
import { useContextLoss } from './useContextLoss';

const { domElement, state } = createFiberState();
vi.mock('@react-three/fiber', () => ({
  useThree: (select: (root: RootState) => unknown) => select(state),
}));

describe('useContextLoss', () => {
  it('reports a loss only while mounted', () => {
    const onLost = vi.fn();
    const { unmount } = renderHook(() => useContextLoss(onLost));
    domElement.dispatchEvent(new Event('webglcontextlost'));
    expect(onLost).toHaveBeenCalledOnce();

    unmount();
    domElement.dispatchEvent(new Event('webglcontextlost'));
    expect(onLost).toHaveBeenCalledOnce();
  });
});
