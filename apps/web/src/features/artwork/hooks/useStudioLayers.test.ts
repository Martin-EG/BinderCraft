import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { createImageFile } from '../testing/createImageFile';
import { useStudioLayers } from './useStudioLayers';

beforeEach(() => {
  vi.stubGlobal('createImageBitmap', async () => ({
    close: vi.fn(),
    height: 1,
    width: 1,
  }));
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});

it('turns chosen files into layers and explains failures', async () => {
  const { result } = renderHook(() => useStudioLayers());
  await act(() => result.current.addImage(createImageFile()));
  await act(() => result.current.addImage(new File(['text'], 'notes.txt')));

  expect(result.current.stack.layers).toHaveLength(1);
  expect(result.current.imageError).toBe('type');
});
