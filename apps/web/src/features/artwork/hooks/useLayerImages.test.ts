import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createImageFile } from '../testing/createImageFile';
import type { ArtworkImage } from '../types/artwork';
import type { EditedLayer } from '../types/layer';
import { useLayerImages } from './useLayerImages';

const close = vi.fn();
const noLayers: readonly EditedLayer[] = [];
const onOpen = vi.fn<(image: ArtworkImage) => void>();
let size = { height: 10, width: 10 };

const setup = () =>
  renderHook(
    ({ layers }: { layers: readonly EditedLayer[] }) => useLayerImages(layers, onOpen),
    { initialProps: { layers: noLayers } },
  );
const getOpened = () => {
  const [image] = onOpen.mock.lastCall ?? [];
  if (!image) throw new Error('Expected an image');
  return image;
};

beforeEach(() => {
  vi.clearAllMocks();
  size = { height: 10, width: 10 };
  vi.stubGlobal('createImageBitmap', async () => ({ ...size, close }));
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:art');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});

describe('useLayerImages', () => {
  it('frees an added image only when no layer uses it', async () => {
    const { rerender, result } = setup();
    const file = createImageFile();
    await act(() => result.current.load(file));
    expect(getOpened()).toMatchObject({ file, url: 'blob:art' });

    const layer = createEditedLayer({ image: getOpened() });
    rerender({ layers: [layer, { ...layer, id: 'copy' }] });
    rerender({ layers: [layer] });
    expect(close).not.toHaveBeenCalled();
    rerender({ layers: [] });
    expect(close).toHaveBeenCalledOnce();
  });

  it('frees added images on unmount', async () => {
    const { rerender, result, unmount } = setup();
    await act(() => result.current.load(createImageFile()));
    rerender({ layers: [createEditedLayer({ image: getOpened() })] });
    unmount();
    expect(close).toHaveBeenCalledOnce();

    await result.current.load(createImageFile());
    expect(close).toHaveBeenCalledTimes(2);
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('rejects unreadable files and too many pixels', async () => {
    const { rerender, result } = setup();
    await act(() => result.current.load(new File(['text'], 'notes.txt')));
    expect(result.current.error).toBe('type');

    size = { height: 6000, width: 10_000 };
    await act(() => result.current.load(createImageFile()));
    expect(result.current.error).toBeNull();
    rerender({ layers: [createEditedLayer({ image: getOpened() })] });
    await act(() => result.current.load(createImageFile()));

    expect(result.current.error).toBe('total');
    expect(onOpen).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
  });
});
