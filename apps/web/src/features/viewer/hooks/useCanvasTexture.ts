import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';

const MAX_ANISOTROPY = 8;

export const useCanvasTexture = (canvas: HTMLCanvasElement): CanvasTexture => {
  const texture = useMemo(() => {
    const created = new CanvasTexture(canvas);
    created.colorSpace = SRGBColorSpace;
    created.anisotropy = MAX_ANISOTROPY;
    return created;
  }, [canvas]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
};
