import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useMediaQuery } from './useMediaQuery';

afterEach(() => vi.restoreAllMocks());

describe('useMediaQuery', () => {
  it('follows changes of the screen', () => {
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
    const { result } = renderHook(() => useMediaQuery('(orientation: portrait)'));
    expect(result.current).toBe(false);

    matches = true;
    act(() => notify());
    expect(result.current).toBe(true);
  });
});
