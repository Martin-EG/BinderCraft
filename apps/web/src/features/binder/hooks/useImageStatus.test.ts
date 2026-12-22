import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { useImageStatus } from './useImageStatus';

it('starts again for each image', () => {
  const { rerender, result } = renderHook(({ url }) => useImageStatus(url), {
    initialProps: { url: 'first' },
  });
  expect(result.current.status).toBe('loading');
  act(() => result.current.onLoad());
  expect(result.current.status).toBe('loaded');

  rerender({ url: 'second' });
  expect(result.current.status).toBe('loading');
  act(() => result.current.onError());
  expect(result.current.status).toBe('failed');
});
