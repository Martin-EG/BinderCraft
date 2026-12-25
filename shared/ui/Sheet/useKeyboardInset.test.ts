import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { useKeyboardInset } from './useKeyboardInset';

afterEach(() => vi.unstubAllGlobals());

it('follows the keyboard', () => {
  const visibleArea = Object.assign(new EventTarget(), {
    height: 600,
    offsetTop: 0,
    scale: 1,
  });
  vi.stubGlobal('innerHeight', 600);
  vi.stubGlobal('visualViewport', visibleArea);
  const { result, unmount } = renderHook(() => useKeyboardInset());
  expect(result.current).toBe(0);

  visibleArea.height = 350;
  act(() => visibleArea.dispatchEvent(new Event('resize')));
  expect(result.current).toBe(250);
  unmount();
});
