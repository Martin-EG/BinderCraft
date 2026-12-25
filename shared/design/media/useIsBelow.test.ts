import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { mockScreenWidth } from '../../testing';
import { useIsBelow } from './useIsBelow';

afterEach(() => vi.restoreAllMocks());

describe('useIsBelow', () => {
  it.each([
    [390, true, true],
    [767, true, true],
    [768, false, true],
    [1088, false, false],
  ])('compares a %i px screen with each breakpoint', (width, tablet, desktop) => {
    mockScreenWidth(width);

    expect(renderHook(() => useIsBelow('tablet')).result.current).toBe(tablet);
    expect(renderHook(() => useIsBelow('desktop')).result.current).toBe(desktop);
  });
});
