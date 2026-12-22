import { useEffect, useState } from 'react';
import type { Texture } from 'three';
import { SRGBColorSpace, TextureLoader } from 'three';

interface LoadedTexture {
  readonly texture: Texture;
  readonly url: string;
}

const MAX_ANISOTROPY = 8;

export const useArtworkTexture = (url: string | null): Texture | null => {
  const [loaded, setLoaded] = useState<LoadedTexture | null>(null);

  useEffect(() => {
    if (!url) return undefined;
    let isActive = true;
    const texture = new TextureLoader().load(url, () => {
      if (isActive) setLoaded({ texture, url });
    });
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = MAX_ANISOTROPY;
    return () => {
      isActive = false;
      texture.dispose();
    };
  }, [url]);

  return loaded?.url === url ? (loaded?.texture ?? null) : null;
};
