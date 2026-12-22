import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useReducedMotion } from './useReducedMotion';

afterEach(() => vi.restoreAllMocks());

describe('useReducedMotion', () => {
  it('follows the system preference', () => {
    let notify: () => void = () => undefined;
    let matches = false;
    vi.spyOn(window, 'matchMedia').mockImplementation(
      () =>
        ({
          get matches() {
            return matches;
          },
          addEventListener: (_: string, listener: () => void) => {
            notify = listener;
          },
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList,
    );
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);

    matches = true;
    act(() => notify());
    expect(result.current).toBe(true);
  });
});
