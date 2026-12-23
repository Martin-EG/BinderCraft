import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createImageFile } from '@features/images/testing/createImageFile';

import { testDesign, testLayer } from '../testing/designFixture';
import type { DesignFiles } from '../types/design';
import { useOpenedDesign } from './useOpenedDesign';

const close = vi.fn();
const createFiles = (file = createImageFile()): DesignFiles => ({
  design: testDesign,
  layers: [testLayer],
  originals: { image: file },
});

beforeEach(() => {
  close.mockReset();
  vi.stubGlobal('createImageBitmap', async () => ({ close, height: 1, width: 1 }));
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});

describe('useOpenedDesign', () => {
  it('opens images and frees them on unmount', async () => {
    const files = createFiles();
    const { result, unmount } = renderHook(() => useOpenedDesign(files));
    expect(result.current).toMatchObject({ isLoading: true, saved: null });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.saved?.layers).toMatchObject([{ id: 'layer' }]);
    unmount();
    expect(close).toHaveBeenCalledOnce();
  });

  it('frees images that finish after leaving', async () => {
    const files = createFiles();
    const { unmount } = renderHook(() => useOpenedDesign(files));
    unmount();

    await waitFor(() => expect(close).toHaveBeenCalledOnce());
  });

  it('starts new designs at once and waits for unknown ones', () => {
    expect(renderHook(() => useOpenedDesign(null)).result.current).toEqual({
      isError: false,
      isLoading: false,
      saved: null,
    });
    expect(renderHook(() => useOpenedDesign(undefined)).result.current.isLoading).toBe(
      true,
    );
  });

  it('reports a damaged image', async () => {
    const files = createFiles(new File(['text'], 'notes.txt'));
    const { result } = renderHook(() => useOpenedDesign(files));

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
