import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { useDebouncedValue } from './useDebouncedValue';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('keeps only the last value of a quick series', () => {
  const { rerender, result } = renderHook(({ value }) => useDebouncedValue(value, 300), {
    initialProps: { value: 'p' },
  });
  rerender({ value: 'pi' });
  act(() => vi.advanceTimersByTime(200));
  rerender({ value: 'pik' });
  act(() => vi.advanceTimersByTime(200));
  expect(result.current).toBe('p');

  act(() => vi.advanceTimersByTime(100));
  expect(result.current).toBe('pik');
});
