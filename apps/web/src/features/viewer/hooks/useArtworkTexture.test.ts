import { act, renderHook } from '@testing-library/react';
import { Texture, TextureLoader } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useArtworkTexture } from './useArtworkTexture';

const finish = new Map<string, () => void>();
const textures = new Map<string, Texture>();

beforeEach(() => {
  vi.spyOn(TextureLoader.prototype, 'load').mockImplementation((url, onLoad) => {
    const texture = new Texture<HTMLImageElement>();
    textures.set(url, texture);
    finish.set(url, () => onLoad?.(texture));
    return texture;
  });
});
afterEach(() => vi.restoreAllMocks());

describe('useArtworkTexture', () => {
  it('waits for each image and releases the previous one', () => {
    const { rerender, result } = renderHook(
      (url: string | null) => useArtworkTexture(url),
      {
        initialProps: 'first' as string | null,
      },
    );
    expect(result.current).toBeNull();
    act(() => finish.get('first')?.());
    expect(result.current).toBe(textures.get('first'));

    const dispose = vi.spyOn(textures.get('first') ?? new Texture(), 'dispose');
    rerender('second');
    expect(result.current).toBeNull();
    expect(dispose).toHaveBeenCalledOnce();

    rerender(null);
    act(() => finish.get('second')?.());
    expect(result.current).toBeNull();
  });
});
