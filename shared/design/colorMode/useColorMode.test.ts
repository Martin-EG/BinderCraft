import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useColorMode } from './useColorMode';

afterEach(() => {
  delete document.documentElement.dataset.colorMode;
  localStorage.clear();
});

describe('useColorMode', () => {
  it('toggles between both modes', () => {
    const { result } = renderHook(() => useColorMode());
    expect(result.current.mode).toBe('light');

    act(() => result.current.toggleMode());
    expect(result.current.mode).toBe('dark');

    act(() => result.current.toggleMode());
    expect(result.current.mode).toBe('light');
  });
});
