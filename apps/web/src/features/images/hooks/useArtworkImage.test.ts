import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createImageFile } from '../testing/createImageFile';
import { useArtworkImage } from './useArtworkImage';

const createBitmap = () => ({ width: 10, height: 10, close: vi.fn() });
const decode = vi.fn();

beforeEach(() => {
  decode.mockReset();
  vi.stubGlobal('createImageBitmap', decode);
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});

describe('useArtworkImage', () => {
  it('loads an image and releases it on unmount', async () => {
    const bitmap = createBitmap();
    decode.mockResolvedValue(bitmap);
    const { result, unmount } = renderHook(() => useArtworkImage());
    await act(() => result.current.load(createImageFile()));
    expect(result.current.image).toMatchObject({ source: bitmap, url: 'blob:art' });

    unmount();

    expect(bitmap.close).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:art');
  });

  it('opens a saved image', async () => {
    decode.mockResolvedValue(createBitmap());
    const file = createImageFile();
    const { result } = renderHook(() => useArtworkImage(file));

    await waitFor(() => expect(result.current.image?.file).toBe(file));
  });

  it('keeps the current image after an invalid choice', async () => {
    decode.mockResolvedValue(createBitmap());
    const { result } = renderHook(() => useArtworkImage());
    await act(() => result.current.load(createImageFile()));
    await act(() => result.current.load(new File(['text'], 'notes.txt')));

    expect(result.current.error).toBe('type');
    expect(result.current.image?.url).toBe('blob:art');
  });

  it('ignores an older image that finishes last', async () => {
    const slow = createBitmap();
    const fast = createBitmap();
    const pending = Promise.withResolvers<typeof slow>();
    decode.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(fast);
    const { result } = renderHook(() => useArtworkImage());

    await act(async () => {
      const first = result.current.load(createImageFile());
      await vi.waitFor(() => expect(decode).toHaveBeenCalledOnce());
      await result.current.load(createImageFile());
      pending.resolve(slow);
      await first;
    });

    expect(result.current.image?.source).toBe(fast);
    expect(slow.close).toHaveBeenCalledOnce();
  });
});
