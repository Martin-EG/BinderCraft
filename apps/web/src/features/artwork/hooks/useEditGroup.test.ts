import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useEditGroup } from './useEditGroup';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe('useEditGroup', () => {
  it('groups quick changes of the same setting', () => {
    const { current: getGroup } = renderHook(() => useEditGroup()).result;
    const first = getGroup('layer', { x: 1 });
    vi.advanceTimersByTime(900);
    expect(getGroup('layer', { x: 2 })).toBe(first);

    vi.advanceTimersByTime(1000);
    const later = getGroup('layer', { x: 3 });
    expect(later).not.toBe(first);
    expect(getGroup('layer', { y: 3 })).not.toBe(later);
    expect(getGroup('other', { x: 3 })).not.toBe(later);
  });

  it('keeps every switch as its own step', () => {
    const { current: getGroup } = renderHook(() => useEditGroup()).result;

    expect(getGroup('layer', { isVisible: false })).toBeUndefined();
  });
});
