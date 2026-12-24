import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { copySelectedText } from './copySelectedText';
import { useCopyText } from './useCopyText';

vi.mock('./copySelectedText');

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it('does not wait for the clipboard request when the selection was copied', async () => {
  const writeText = vi.fn(() => new Promise<void>(() => {}));
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  vi.mocked(copySelectedText).mockReturnValue(true);
  const { result } = renderHook(() => useCopyText('Paint'));
  await act(() => result.current.copy());

  expect(copySelectedText).toHaveBeenCalledWith('Paint');
  expect(writeText).not.toHaveBeenCalled();
  expect(result.current.status).toBe('copied');
});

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
