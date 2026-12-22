import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useLeaveGuard } from './useLeaveGuard';

describe('useLeaveGuard', () => {
  it('runs immediately without changes', () => {
    const action = vi.fn();
    const { result } = renderHook(() => useLeaveGuard(false));
    act(() => result.current.guard(action));

    expect(action).toHaveBeenCalledOnce();
    expect(result.current.isConfirming).toBe(false);
  });

  it('waits for confirmation when changes would be lost', () => {
    const action = vi.fn();
    const { result } = renderHook(() => useLeaveGuard(true));
    act(() => result.current.guard(action));
    act(() => result.current.cancel());
    expect(action).not.toHaveBeenCalled();

    act(() => result.current.guard(action));
    expect(result.current.isConfirming).toBe(true);
    act(() => result.current.confirm());
    expect(action).toHaveBeenCalledOnce();
    expect(result.current.isConfirming).toBe(false);
  });
});
