import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { useCopyText } from './useCopyText';

afterEach(() => vi.unstubAllGlobals());

it('reports success and failure for the current text only', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const { rerender, result } = renderHook(({ text }) => useCopyText(text), {
    initialProps: { text: 'first' },
  });
  await act(() => result.current.copy());
  expect(writeText).toHaveBeenCalledWith('first');
  expect(result.current.status).toBe('copied');

  rerender({ text: 'second' });
  expect(result.current.status).toBe('idle');

  writeText.mockRejectedValue(new Error('Denied'));
  await act(() => result.current.copy());
  expect(result.current.status).toBe('failed');
});
