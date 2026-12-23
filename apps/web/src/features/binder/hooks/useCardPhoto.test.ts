import { act, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { photoCard } from '@features/cards/testing/photoCard';
import { renderFeatureHook } from '@features/common/testing/renderFeature';
import { artworkStorage } from '@features/images/data/artworkStorage';
import { createImageFile } from '@features/images/testing/createImageFile';

import { useCardPhoto } from './useCardPhoto';

beforeEach(() => {
  vi.stubGlobal('createImageBitmap', async () => ({
    close: vi.fn(),
    height: 10,
    width: 10,
  }));
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:photo');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});
afterEach(() => vi.restoreAllMocks());

const setup = (photo?: typeof photoCard.photo) =>
  renderFeatureHook(() => useCardPhoto(photo));

describe('useCardPhoto', () => {
  it('replaces a photo only after a change', async () => {
    const { result } = setup(photoCard.photo);
    expect(result.current).toMatchObject({ isLoading: true });
    await waitFor(() => expect(result.current.image).not.toBeNull());
    expect(result.current.getChange()).toEqual({ type: 'keep' });

    const framing = { zoom: 300, horizontal: 0, vertical: 0 };
    act(() => result.current.setFraming(framing));
    expect(result.current.getChange()).toMatchObject({ framing, type: 'replace' });
  });

  it('adds, removes and adds a photo again', async () => {
    const { result } = setup();
    expect(result.current).toMatchObject({ image: null, isLoading: false });
    act(() => result.current.select(createImageFile()));
    await waitFor(() => expect(result.current.image).not.toBeNull());

    act(() => result.current.remove());
    expect(result.current.image).toBeNull();
    expect(result.current.getChange()).toEqual({ type: 'remove' });

    act(() => result.current.select(createImageFile()));
    await waitFor(() => expect(result.current.getChange().type).toBe('replace'));
  });

  it('keeps the saved photo when it cannot be opened', async () => {
    vi.spyOn(artworkStorage, 'downloadOriginal').mockRejectedValue(new Error('Offline'));
    const { result } = setup(photoCard.photo);
    await waitFor(() => expect(result.current.hasLoadError).toBe(true));

    expect(result.current.getChange()).toEqual({ type: 'keep' });
  });
});
