import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createImageFile } from '@features/images/testing/createImageFile';
import type { ArtworkImage } from '@features/images/types/image';

import { alignResult } from '../data/alignResult';
import { createEditedLayer } from '../testing/createEditedLayer';
import type { EditedLayer, LayerSettings } from '../types/layer';
import { useLayerImages } from './useLayerImages';

vi.mock('../data/alignResult');

const close = vi.fn();
const noLayers: readonly EditedLayer[] = [];
const onOpen = vi.fn<(image: ArtworkImage, placement?: Partial<LayerSettings>) => void>();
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

  it('places the result of a page picture and reports success', async () => {
    const { result } = setup();
    const picture = {
      art: { height: 70, left: 0, top: 0, width: 100 },
      card: { pocket: 2, left: 110, top: 0, right: 160, bottom: 70 },
      height: 70,
      otherCards: [],
      url: 'https://files/card',
      width: 160,
    };
    const placement = { scale: 100, x: 80, y: 50 };
    vi.mocked(alignResult).mockResolvedValue(placement);
    await act(async () =>
      expect(await result.current.load(createImageFile(), picture)).toBe(true),
    );
    expect(onOpen.mock.lastCall?.[1]).toEqual(placement);
    expect(alignResult).toHaveBeenCalledWith(picture, getOpened().source);

    await act(async () =>
      expect(await result.current.load(new File(['text'], 'notes.txt'))).toBe(false),
    );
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
