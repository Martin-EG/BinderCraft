import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import { useShareToken } from './useShareToken';

afterEach(() => window.history.replaceState(null, '', '/'));

it('follows the token in the address', () => {
  window.history.replaceState(null, '', '/share#first');
  const { result, unmount } = renderHook(() => useShareToken());
  expect(result.current).toBe('first');

  act(() => {
    window.history.replaceState(null, '', '/share#second');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(result.current).toBe('second');
  unmount();
});
