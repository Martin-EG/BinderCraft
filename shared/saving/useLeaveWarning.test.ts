import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useLeaveWarning } from './useLeaveWarning';

const isLeavingBlocked = () => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

describe('useLeaveWarning', () => {
  it('warns only while active', () => {
    const { rerender, unmount } = renderHook((isActive) => useLeaveWarning(isActive), {
      initialProps: false,
    });
    expect(isLeavingBlocked()).toBe(false);

    rerender(true);
    expect(isLeavingBlocked()).toBe(true);

    unmount();
    expect(isLeavingBlocked()).toBe(false);
  });
});
